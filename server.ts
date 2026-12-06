import express from 'express';
import path from 'path';
import fs from 'fs';
import { Firestore } from '@google-cloud/firestore';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Firestore
let db: Firestore | null = null;
try {
  const blueprintPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(blueprintPath)) {
    const config = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
    db = new Firestore({
      projectId: config.projectId,
      databaseId: config.firestoreDatabaseId || '(default)',
    });
    console.log(`[Firestore] Initialized successfully with project "${config.projectId}" and database "${config.firestoreDatabaseId || '(default)'}"`);
  } else {
    console.log('[Firestore] Config file not found, running without direct Firestore connection (Simulation Fallback active)');
  }
} catch (err) {
  console.error('[Firestore] Failed to initialize server-side Firestore:', err);
}

// Memory database for local fallback simulation
const simulatedDb: {
  users: Record<string, any>;
  transactions: Record<string, any[]>;
} = {
  users: {},
  transactions: {}
};

// HELPER: Write or read billing to/from real Firestore or local simulation fallback
async function getUserBilling(userId: string) {
  if (db) {
    try {
      const userRef = db.collection('users').doc(userId);
      const docSnap = await userRef.get();
      if (docSnap.exists) {
        return docSnap.data();
      }
    } catch (err) {
      console.error(`[getUserBilling] Failed to get user ${userId}:`, err);
    }
  }
  return simulatedDb.users[userId] || null;
}

async function updateUserBilling(userId: string, data: any) {
  if (db) {
    try {
      const userRef = db.collection('users').doc(userId);
      await userRef.set(data, { merge: true });
      return;
    } catch (err) {
      console.error(`[updateUserBilling] Failed to update user ${userId}:`, err);
    }
  }
  simulatedDb.users[userId] = { ...(simulatedDb.users[userId] || {}), ...data };
}

async function checkIsTransactionProcessed(userId: string, paymentId: string) {
  if (db) {
    try {
      const txRef = db.collection('users').doc(userId).collection('transactions').doc(paymentId);
      const txSnap = await txRef.get();
      return txSnap.exists;
    } catch (err) {
      console.error('[checkIsTransactionProcessed] Firestore check failed, fallback to memory:', err);
    }
  }
  const userTxs = simulatedDb.transactions[userId] || [];
  return userTxs.some(t => t.id === paymentId);
}

async function recordTransaction(userId: string, paymentId: string, amount: number) {
  const txData = {
    id: paymentId,
    amount: amount,
    date: new Date().toISOString(),
    status: 'paid'
  };

  if (db) {
    try {
      const txRef = db.collection('users').doc(userId).collection('transactions').doc(paymentId);
      await txRef.set(txData);
      return;
    } catch (err) {
      console.error('[recordTransaction] Firestore record failed, fallback to memory:', err);
    }
  }

  if (!simulatedDb.transactions[userId]) {
    simulatedDb.transactions[userId] = [];
  }
  simulatedDb.transactions[userId].push(txData);
}

// -------------------------------------------------------------
// PAYMENT GATEWAYS INTEGRATIONS
// -------------------------------------------------------------

/**
 * Handles ASAAS integration
 */
async function createAsaasPix(userId: string, name: string, email: string, value: number, plan: string) {
  const asaasKey = process.env.ASAAS_API_KEY;
  const asaasEnv = process.env.ASAAS_ENV || 'sandbox'; // sandbox or production
  const baseUrl = asaasEnv === 'production' ? 'https://api.asaas.com/v3' : 'https://sandbox.asaas.com/api/v3';

  if (!asaasKey) {
    throw new Error('Asaas key not configured');
  }

  // 1. Create or Find Customer
  console.log(`[Asaas] Registering/Retrieving customer for: ${email}`);
  const customerRes = await fetch(`${baseUrl}/customers?email=${encodeURIComponent(email)}`, {
    headers: { 'access_token': asaasKey }
  });
  
  let customerId = '';
  if (customerRes.ok) {
    const customersData = await customerRes.json();
    if (customersData.data && customersData.data.length > 0) {
      customerId = customersData.data[0].id;
    }
  }

  if (!customerId) {
    const createCustomerRes = await fetch(`${baseUrl}/customers`, {
      method: 'POST',
      headers: {
        'access_token': asaasKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        externalReference: userId
      })
    });
    if (!createCustomerRes.ok) {
      const errTxt = await createCustomerRes.text();
      throw new Error(`Asaas customer registration failed: ${errTxt}`);
    }
    const customer = await createCustomerRes.json();
    customerId = customer.id;
  }

  // 2. Save customerId in user's profile
  await updateUserBilling(userId, { gatewayCustomerId: customerId });

  // 3. Create PIX Charge
  const today = new Date();
  const dueDate = new Date(today.getTime() + 1000 * 60 * 60 * 24).toISOString().split('T')[0]; // Valid for 24 hours

  const paymentBody = {
    customer: customerId,
    billingType: 'PIX',
    value: value,
    dueDate: dueDate,
    description: `Casal Financas - Plano ${plan === 'annual' ? 'Anual' : 'Mensal'}`,
    externalReference: userId
  };

  const paymentRes = await fetch(`${baseUrl}/payments`, {
    method: 'POST',
    headers: {
      'access_token': asaasKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(paymentBody)
  });

  if (!paymentRes.ok) {
    const errTxt = await paymentRes.text();
    throw new Error(`Asaas charge creation failed: ${errTxt}`);
  }

  const payment = await paymentRes.json();
  const paymentId = payment.id;

  // 4. Retrieve Pix QR Code and Copia e Cola payload
  const qrCodeRes = await fetch(`${baseUrl}/payments/${paymentId}/pixQrCode`, {
    headers: { 'access_token': asaasKey }
  });

  if (!qrCodeRes.ok) {
    const errTxt = await qrCodeRes.text();
    throw new Error(`Asaas Pix QR retrieval failed: ${errTxt}`);
  }

  const qrData = await qrCodeRes.json();
  return {
    qrCode: qrData.encodedImage, // base64 representation
    qrCodeCopyAndPaste: qrData.payload, // copia e cola payload
    paymentId: paymentId
  };
}

/**
 * Handles MERCADO PAGO integration
 */
async function createMercadoPagoPix(userId: string, name: string, email: string, value: number, plan: string) {
  const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!mpToken) {
    throw new Error('Mercado Pago token not configured');
  }

  // Split name into first and last
  const nameParts = name.split(' ');
  const firstName = nameParts[0] || 'Casal';
  const lastName = nameParts.slice(1).join(' ') || 'Parceiro';

  const body = {
    transaction_amount: value,
    description: `Casal Finanças - Plano ${plan === 'annual' ? 'Anual' : 'Mensal'}`,
    payment_method_id: 'pix',
    payer: {
      email: email,
      first_name: firstName,
      last_name: lastName,
      identification: {
        type: 'CPF',
        number: '12345678909' // Placeholder standard Brazilian CPF required by Mercado Pago API
      }
    },
    external_reference: userId,
    metadata: {
      user_id: userId,
      plan: plan
    }
  };

  const res = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${mpToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errTxt = await res.text();
    throw new Error(`Mercado Pago charge creation failed: ${errTxt}`);
  }

  const payment = await res.json();
  const paymentId = String(payment.id);
  const transactionData = payment.point_of_interaction?.transaction_data;

  if (!transactionData) {
    throw new Error('Mercado Pago did not return Pix transaction data');
  }

  return {
    qrCode: transactionData.qr_code_base64, // base64 string
    qrCodeCopyAndPaste: transactionData.qr_code, // copia e cola code
    paymentId: paymentId
  };
}

/**
 * SIMULATED GATEWAY FALLBACK
 */
function createSimulatedPix(userId: string, value: number, plan: string) {
  // Return a beautiful custom SVG QR code and a simulated copia-e-cola string
  const simulatedCopyAndPaste = `00020101021226830014br.gov.bcb.pix2561api.casalfinancas.com/v2/cob/${userId}-${Date.now()}5204000053039865405${value.toFixed(2)}5802BR5915Casal Financas6009SAO PAULO62070503***6304`;
  
  const simulatedSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" fill="%23F9F8F4"/><g fill="%23C1664A"><rect x="10" y="10" width="25" height="25" rx="2"/><rect x="65" y="10" width="25" height="25" rx="2"/><rect x="10" y="65" width="25" height="25" rx="2"/><rect x="42" y="42" width="16" height="16" rx="1"/><rect x="45" y="15" width="10" height="10" rx="1"/><rect x="15" y="45" width="10" height="10" rx="1"/><rect x="75" y="45" width="10" height="10" rx="1"/><rect x="45" y="75" width="10" height="10" rx="1"/></g><text x="50" y="53" font-family="sans-serif" font-size="6" font-weight="bold" fill="%233D3D3D" text-anchor="middle">PIX TEST</text></svg>`;

  return {
    qrCode: simulatedSvg,
    qrCodeCopyAndPaste: simulatedCopyAndPaste,
    paymentId: `sim-pay-${Date.now()}`
  };
}

// -------------------------------------------------------------
// ENDPOINTS
// -------------------------------------------------------------

// 1. Create Subscription Pix
app.post('/api/payments/create-subscription', async (req, res) => {
  const { userId, plan, email, name, value } = req.body;

  if (!userId || !plan || !email) {
    return res.status(400).send('Dados ausentes para criação da assinatura');
  }

  try {
    const chargeValue = Number(value) || (plan === 'annual' ? 149.90 : 19.90);
    console.log(`[Billing] Creating charge for user ${userId} (${email}), Plan: ${plan}, Value: R$ ${chargeValue}`);

    let paymentResult;
    if (process.env.MERCADO_PAGO_ACCESS_TOKEN) {
      paymentResult = await createMercadoPagoPix(userId, name || 'Membro do Casal', email, chargeValue, plan);
    } else if (process.env.ASAAS_API_KEY) {
      paymentResult = await createAsaasPix(userId, name || 'Membro do Casal', email, chargeValue, plan);
    } else {
      console.log('[Billing] No payment keys configured. Falling back to Simulated Pix.');
      paymentResult = createSimulatedPix(userId, chargeValue, plan);
    }

    res.json({
      success: true,
      qrCode: paymentResult.qrCode,
      qrCodeCopyAndPaste: paymentResult.qrCodeCopyAndPaste,
      paymentId: paymentResult.paymentId
    });
  } catch (error: any) {
    console.error('[Billing] Create payment error:', error);
    res.status(500).send(`Erro ao processar pagamento: ${error.message || error}`);
  }
});

// 2. Gateway Webhook
app.post('/api/payments/webhook', async (req, res) => {
  const webhookToken = process.env.WEBHOOK_TOKEN;
  const reqToken = req.headers['x-webhook-token'] || req.headers['authorization'];

  // Security Verification (Optional but recommended)
  if (webhookToken && reqToken !== webhookToken) {
    console.warn('[Webhook] Rejected due to invalid webhook signature token');
    return res.status(401).send('Unauthorized webhook token');
  }

  try {
    const payload = req.body;
    console.log('[Webhook] Received webhook event:', JSON.stringify(payload));

    let userId = '';
    let eventType = '';
    let paymentId = '';
    let amount = 0;
    let isApproved = false;
    let isOverdueOrDeleted = false;

    // A. Detect Asaas Event Structure
    if (payload.event && payload.payment) {
      eventType = payload.event;
      paymentId = payload.payment.id;
      userId = payload.payment.externalReference;
      amount = payload.payment.value;

      if (eventType === 'PAYMENT_RECEIVED' || eventType === 'PAYMENT_CONFIRMED') {
        isApproved = true;
      } else if (eventType === 'PAYMENT_OVERDUE' || eventType === 'PAYMENT_DELETED' || eventType === 'PAYMENT_REFUNDED') {
        isOverdueOrDeleted = true;
      }
    } 
    // B. Detect Mercado Pago Event Structure
    else if (payload.action && payload.data && payload.action.startsWith('payment.')) {
      paymentId = String(payload.data.id);
      console.log(`[Webhook] Mercado Pago payment event. Fetching details for ID: ${paymentId}`);
      
      const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
      if (mpToken) {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
          headers: { 'Authorization': `Bearer ${mpToken}` }
        });
        if (mpRes.ok) {
          const mpPay = await mpRes.json();
          userId = mpPay.external_reference || (mpPay.metadata && mpPay.metadata.user_id);
          amount = mpPay.transaction_amount;
          
          if (mpPay.status === 'approved') {
            isApproved = true;
          } else if (mpPay.status === 'rejected' || mpPay.status === 'cancelled' || mpPay.status === 'refunded') {
            isOverdueOrDeleted = true;
          }
        } else {
          console.error(`[Webhook] Failed to fetch Mercado Pago payment ${paymentId}`);
        }
      }
    }

    if (!userId) {
      console.log('[Webhook] Webhook event does not contain a valid userId/externalReference. Skipping.');
      return res.status(200).send('Skipped - No User reference');
    }

    // IDEMPOTENCY GUARD: Verify if transaction was already processed
    if (isApproved) {
      const isAlreadyProcessed = await checkIsTransactionProcessed(userId, paymentId);
      if (isAlreadyProcessed) {
        console.log(`[Webhook] Payment ${paymentId} for user ${userId} already processed. Returning success idempotently.`);
        return res.status(200).send('Payment already processed');
      }

      // Record transaction to preserve idempotency
      await recordTransaction(userId, paymentId, amount);

      // Extend Subscription (30 days)
      const currentBilling = await getUserBilling(userId) || {};
      const currentExpiry = currentBilling.subscriptionExpiresAt ? new Date(currentBilling.subscriptionExpiresAt) : new Date();
      
      // If current subscription is already expired, extend from today. Else, extend from previous expiry.
      const baseDate = currentExpiry.getTime() > Date.now() ? currentExpiry : new Date();
      const nextExpiry = new Date(baseDate.getTime() + 1000 * 60 * 60 * 24 * 30); // Add 30 days

      await updateUserBilling(userId, {
        status: 'active',
        subscriptionExpiresAt: nextExpiry.toISOString(),
        lastPaymentDate: new Date().toISOString()
      });

      console.log(`[Webhook] Successfully activated user ${userId}. Subscription expires on ${nextExpiry.toISOString()}`);
    } else if (isOverdueOrDeleted) {
      await updateUserBilling(userId, {
        status: 'suspended'
      });
      console.log(`[Webhook] Suspended subscription for user ${userId} due to overdue/deleted payment`);
    }

    res.status(200).send('Webhook processed successfully');
  } catch (error: any) {
    console.error('[Webhook] Failed to process webhook event:', error);
    res.status(500).send(`Webhook handling error: ${error.message || error}`);
  }
});

// 3. Check Payment Status manually or poll status
app.get('/api/payments/check-status', async (req, res) => {
  const { userId, paymentId } = req.query;

  if (!userId) {
    return res.status(400).send('UserId required');
  }

  try {
    // 1. In simulation mode (or when explicitly requested), allow instant test bypass!
    // Since paymentId is generated and we might be testing locally, let's allow a simulation flag or auto-bypass for "sim-pay-"
    if (paymentId && String(paymentId).startsWith('sim-pay-')) {
      console.log(`[Billing] Simulated payment manual check triggered. Simulating approved payment for user ${userId}`);
      
      const nextExpiry = new Date();
      nextExpiry.setDate(nextExpiry.getDate() + 30);

      await updateUserBilling(String(userId), {
        status: 'active',
        subscriptionExpiresAt: nextExpiry.toISOString(),
        lastPaymentDate: new Date().toISOString()
      });

      return res.json({ status: 'active', paid: true });
    }

    // 2. Load latest profile
    const billing = await getUserBilling(String(userId));
    if (!billing) {
      return res.json({ status: 'trial', paid: false });
    }

    // 3. Check real gateway status if paymentId is active
    if (paymentId) {
      const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
      const asaasKey = process.env.ASAAS_API_KEY;

      if (mpToken && !String(paymentId).startsWith('pay_')) {
        // Query Mercado Pago
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
          headers: { 'Authorization': `Bearer ${mpToken}` }
        });
        if (mpRes.ok) {
          const mpPay = await mpRes.json();
          if (mpPay.status === 'approved') {
            const isAlreadyProcessed = await checkIsTransactionProcessed(String(userId), String(paymentId));
            if (!isAlreadyProcessed) {
              await recordTransaction(String(userId), String(paymentId), mpPay.transaction_amount);
              
              const currentExpiry = billing.subscriptionExpiresAt ? new Date(billing.subscriptionExpiresAt) : new Date();
              const baseDate = currentExpiry.getTime() > Date.now() ? currentExpiry : new Date();
              const nextExpiry = new Date(baseDate.getTime() + 1000 * 60 * 60 * 24 * 30);

              const updated = {
                status: 'active',
                subscriptionExpiresAt: nextExpiry.toISOString(),
                lastPaymentDate: new Date().toISOString()
              };
              await updateUserBilling(String(userId), updated);
              return res.json({ status: 'active', paid: true });
            }
          }
        }
      } else if (asaasKey && String(paymentId).startsWith('pay_')) {
        // Query Asaas
        const asaasEnv = process.env.ASAAS_ENV || 'sandbox';
        const baseUrl = asaasEnv === 'production' ? 'https://api.asaas.com/v3' : 'https://sandbox.asaas.com/api/v3';
        const asaasRes = await fetch(`${baseUrl}/payments/${paymentId}`, {
          headers: { 'access_token': asaasKey }
        });
        if (asaasRes.ok) {
          const asaasPay = await asaasRes.json();
          if (asaasPay.status === 'RECEIVED' || asaasPay.status === 'CONFIRMED') {
            const isAlreadyProcessed = await checkIsTransactionProcessed(String(userId), String(paymentId));
            if (!isAlreadyProcessed) {
              await recordTransaction(String(userId), String(paymentId), asaasPay.value);
              
              const currentExpiry = billing.subscriptionExpiresAt ? new Date(billing.subscriptionExpiresAt) : new Date();
              const baseDate = currentExpiry.getTime() > Date.now() ? currentExpiry : new Date();
              const nextExpiry = new Date(baseDate.getTime() + 1000 * 60 * 60 * 24 * 30);

              const updated = {
                status: 'active',
                subscriptionExpiresAt: nextExpiry.toISOString(),
                lastPaymentDate: new Date().toISOString()
              };
              await updateUserBilling(String(userId), updated);
              return res.json({ status: 'active', paid: true });
            }
          }
        }
      }
    }

    res.json({
      status: billing.status || 'trial',
      paid: billing.status === 'active'
    });
  } catch (error) {
    console.error('[Billing] Status check failed:', error);
    res.status(500).send('Error checking status');
  }
});


// -------------------------------------------------------------
// VITE DEV SERVER AND PRODUCTION SERVING MIDDLEWARE Setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[Vite] Mounted development server middleware successfully.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (!fs.existsSync(distPath) || !fs.existsSync(path.join(distPath, 'index.html'))) {
      console.warn('[Vite] Diretório dist não encontrado. Inicializando fallback Vite SPA middleware.');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      // 1. Static hashed assets (JS/CSS in /assets) can be cached safely for 1 year
      const assetsPath = path.join(distPath, 'assets');
      if (fs.existsSync(assetsPath)) {
        app.use('/assets', express.static(assetsPath, {
          maxAge: '1y',
          immutable: true,
        }));
      }

      // 2. Static root files with no-cache header on html
      app.use(express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      }));

      // 3. Fallback for SPA routing - index.html is NEVER cached
      app.get('*', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(path.join(distPath, 'index.html'));
      });
      console.log('[Vite] Mounted production build files serving with active cache-busting.');
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Express] Server active and listening on http://localhost:${PORT}`);
  });
}

startServer();
