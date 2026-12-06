import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  ShieldCheck, 
  QrCode, 
  Copy, 
  Check, 
  RefreshCw, 
  Sparkles, 
  TrendingUp, 
  Calendar, 
  Heart,
  CreditCard,
  AlertTriangle,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { isFirebaseActive } from '../firebase';

interface PaywallProps {
  authUser: {
    uid: string;
    name: string;
    email: string;
    photoURL: string;
  };
  userBilling: {
    status: 'trial' | 'active' | 'suspended' | 'canceled';
    trialEndsAt?: any;
    subscriptionExpiresAt?: any;
    gatewayCustomerId?: string;
    lastPaymentDate?: any;
  } | null;
  onLogout: () => Promise<void>;
  onRefreshBilling: () => Promise<void>;
}

export default function Paywall({ authUser, userBilling, onLogout, onRefreshBilling }: PaywallProps) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('monthly');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    qrCode: string;
    qrCodeCopyAndPaste: string;
    paymentId: string;
    value: number;
  } | null>(null);
  
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic pricing loaded from CommercializationPortal configuration
  const [prices, setPrices] = useState({
    monthly: 19.90,
    annual: 149.90
  });

  useEffect(() => {
    const loadPrices = () => {
      const savedMonthly = localStorage.getItem('ff_price_monthly');
      const savedAnnual = localStorage.getItem('ff_price_annual');
      setPrices({
        monthly: savedMonthly ? parseFloat(savedMonthly) : 19.90,
        annual: savedAnnual ? parseFloat(savedAnnual) : 149.90
      });
    };
    loadPrices();
    window.addEventListener('prices-updated', loadPrices);
    return () => window.removeEventListener('prices-updated', loadPrices);
  }, []);

  // Poll for payment status once a QR code is active
  useEffect(() => {
    if (!paymentData) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/payments/check-status?userId=${authUser.uid}&paymentId=${paymentData.paymentId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'active' || data.paid) {
            clearInterval(interval);
            // Trigger update in main app
            await onRefreshBilling();
          }
        }
      } catch (err) {
        console.error('Error polling payment status:', err);
      }
    }, 6000); // Poll every 6 seconds

    return () => clearInterval(interval);
  }, [paymentData, authUser.uid, onRefreshBilling]);

  const handleGeneratePix = async () => {
    setLoading(true);
    setError(null);
    try {
      const value = selectedPlan === 'monthly' ? prices.monthly : prices.annual;
      const response = await fetch('/api/payments/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: authUser.uid,
          plan: selectedPlan,
          email: authUser.email,
          name: authUser.name,
          value: value
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Falha ao gerar Pix de Assinatura');
      }

      const data = await response.json();
      setPaymentData({
        qrCode: data.qrCode,
        qrCodeCopyAndPaste: data.qrCodeCopyAndPaste,
        paymentId: data.paymentId,
        value: value
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocorreu um erro ao gerar a cobrança. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    setVerifying(true);
    setError(null);
    try {
      await onRefreshBilling();
      // Wait a tiny bit for state updates to populate
      setTimeout(() => {
        setVerifying(false);
      }, 1000);
    } catch (err: any) {
      setError('Ainda não identificamos o pagamento. Se você já pagou, aguarde alguns instantes e verifique novamente.');
      setVerifying(false);
    }
  };

  const handleCopyCode = () => {
    if (!paymentData) return;
    navigator.clipboard.writeText(paymentData.qrCodeCopyAndPaste);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const trialDaysRemaining = () => {
    if (!userBilling || !userBilling.trialEndsAt) return 0;
    const diff = new Date(userBilling.trialEndsAt).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const isTrialExpired = !userBilling || trialDaysRemaining() <= 0;

  return (
    <div className="min-h-screen bg-[#F5F3ED] flex items-center justify-center p-4 md:p-8 font-sans selection:bg-[#C1664A]/20">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-stone-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col md:flex-row">
        
        {/* Left column: Brand & Benefits */}
        <div className="md:w-1/2 bg-[#F9F8F4] p-8 md:p-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-100">
          <div>
            <div className="flex items-center gap-2 text-[#C1664A] mb-8">
              <Heart className="w-5 h-5 fill-[#C1664A]" />
              <span className="font-extrabold uppercase tracking-widest text-[11px] font-sans">Casal Finanças</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-stone-800 tracking-tight leading-tight mb-4">
              {userBilling?.status === 'suspended' ? 'Sua assinatura está suspensa' : 'Pronto para blindar seu casamento financeiro?'}
            </h2>
            
            <p className="text-stone-500 text-xs leading-relaxed mb-8">
              Junte-se a milhares de casais que planejam, investem e multiplicam juntos com total sincronia e harmonia, sem planilhas confusas.
            </p>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-black uppercase text-stone-700 tracking-wider">Acesso Total em Tempo Real</h4>
                  <p className="text-stone-500 text-[10px]">Sincronização instantânea na nuvem para marido e esposa.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-black uppercase text-stone-700 tracking-wider">Orçamento Inteligente</h4>
                  <p className="text-stone-500 text-[10px]">Controle de categorias, metas financeiras conjuntas e calendários.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <Calendar className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-black uppercase text-stone-700 tracking-wider">Lançamentos Recorrentes e Lista de Compras</h4>
                  <p className="text-stone-500 text-[10px]">Controle de despesas fixas e compras colaborativas de mercado.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-200/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-stone-200">
                <img src={authUser.photoURL} alt={authUser.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-stone-700 leading-tight">{authUser.name}</p>
                <p className="text-[9px] text-stone-400">{authUser.email}</p>
              </div>
            </div>

            <button 
              onClick={onLogout}
              className="flex items-center gap-1.5 text-[10px] text-stone-400 hover:text-rose-600 font-extrabold uppercase tracking-wider cursor-pointer hover:underline transition-all"
            >
              <LogOut className="w-3 h-3" />
              Sair
            </button>
          </div>
        </div>

        {/* Right column: Pricing or QR Code generation */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {!paymentData ? (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 justify-center mb-2">
                  <Lock className="w-4 h-4 text-[#C1664A]" />
                  <span className="text-xs font-bold text-[#C1664A] uppercase tracking-wider">Assinatura Premium</span>
                </div>

                {/* Expiry Badge / Alert */}
                {userBilling?.status === 'trial' && (
                  <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex items-center gap-2.5 text-stone-600">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                    <span className="text-[10px] font-medium">
                      {isTrialExpired ? 'Seu período de testes grátis expirou.' : `Você possui ${trialDaysRemaining()} dias de testes grátis restantes.`}
                    </span>
                  </div>
                )}

                {/* Plan Selector */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-stone-400 tracking-wider block">Escolha seu plano</label>
                  
                  <div 
                    onClick={() => setSelectedPlan('monthly')}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${
                      selectedPlan === 'monthly' ? 'border-[#C1664A] bg-[#C1664A]/5 shadow-sm' : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedPlan === 'monthly' ? 'border-[#C1664A]' : 'border-stone-300'
                      }`}>
                        {selectedPlan === 'monthly' && <div className="w-2.5 h-2.5 rounded-full bg-[#C1664A]" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-stone-700 uppercase tracking-wide">Plano Mensal</h4>
                        <p className="text-stone-400 text-[10px]">Cobrança recorrente a cada 30 dias</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-stone-800">R$ {prices.monthly.toFixed(2)}</span>
                      <span className="text-[9px] text-stone-400 block">/ mês</span>
                    </div>
                  </div>

                  <div 
                    onClick={() => setSelectedPlan('annual')}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center relative overflow-hidden ${
                      selectedPlan === 'annual' ? 'border-[#C1664A] bg-[#C1664A]/5 shadow-sm' : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {/* Discount badge */}
                    <div className="absolute top-0 right-0 bg-[#C1664A] text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-bl-lg">
                      Economize ~37%
                    </div>

                    <div className="flex items-center gap-3">
                      <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedPlan === 'annual' ? 'border-[#C1664A]' : 'border-stone-300'
                      }`}>
                        {selectedPlan === 'annual' && <div className="w-2.5 h-2.5 rounded-full bg-[#C1664A]" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-stone-700 uppercase tracking-wide">Plano Anual</h4>
                        <p className="text-stone-400 text-[10px]">Acesso completo por 1 ano inteiro</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-stone-800">R$ {prices.annual.toFixed(2)}</span>
                      <span className="text-[9px] text-stone-400 block">/ ano</span>
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="text-rose-500 text-[10px] font-bold text-center bg-rose-50 border border-rose-100 p-2.5 rounded-xl">
                    {error}
                  </p>
                )}

                <button
                  disabled={loading}
                  onClick={handleGeneratePix}
                  className="w-full py-3.5 px-4 bg-[#C1664A] hover:bg-[#A34E34] text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-md cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Gerando cobrança Pix...
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4" />
                      Gerar Pix de Assinatura
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1 text-stone-400 text-[9px] uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  Ambiente seguro e certificado via Banco Central
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="qrcode"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6 flex flex-col items-center text-center"
              >
                <div>
                  <h3 className="text-base font-black text-stone-800 uppercase tracking-wider mb-1">Aguardando Pagamento Pix</h3>
                  <p className="text-stone-400 text-[10px]">Acesse seu app do banco e escaneie o código abaixo</p>
                </div>

                {/* QR Code display */}
                <div className="p-4 bg-white border border-stone-200 rounded-3xl shadow-sm relative group">
                  {paymentData.qrCode ? (
                    <img 
                      src={paymentData.qrCode.startsWith('data:') ? paymentData.qrCode : `data:image/png;base64,${paymentData.qrCode}`} 
                      alt="QR Code Pix" 
                      referrerPolicy="no-referrer"
                      className="w-40 h-40 object-contain mx-auto" 
                    />
                  ) : (
                    <div className="w-40 h-40 flex items-center justify-center bg-stone-50 border border-dashed border-stone-200 rounded-2xl">
                      <QrCode className="w-10 h-10 text-stone-300" />
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-3xl">
                    <span className="text-[10px] font-black uppercase text-stone-700 tracking-wider">Pix no valor de R$ {paymentData.value.toFixed(2)}</span>
                  </div>
                </div>

                {/* Copy paste input */}
                <div className="w-full space-y-2">
                  <label className="text-[9px] font-black uppercase text-stone-400 tracking-wider block text-left">Código Copia e Cola</label>
                  <div className="flex border border-stone-200 rounded-xl overflow-hidden bg-stone-50/50">
                    <input 
                      type="text" 
                      readOnly 
                      value={paymentData.qrCodeCopyAndPaste} 
                      className="flex-1 py-2.5 px-3.5 bg-transparent border-none text-[9px] font-mono text-stone-600 focus:ring-0 overflow-ellipsis select-all" 
                    />
                    <button 
                      onClick={handleCopyCode}
                      className="px-4 bg-[#C1664A] text-white font-bold hover:bg-[#A34E34] transition-all flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="w-full grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentData(null)}
                    className="py-2.5 px-3.5 border border-stone-300 hover:bg-stone-50 text-stone-600 font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    Mudar Plano
                  </button>

                  <button
                    disabled={verifying}
                    onClick={handleVerifyPayment}
                    className="py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                  >
                    {verifying ? (
                      <RefreshCw className="w-3 animate-spin" />
                    ) : (
                      <Check className="w-3" />
                    )}
                    Verificar Pagamento
                  </button>
                </div>

                {error && (
                  <p className="text-rose-500 text-[9px] font-bold bg-rose-50 border border-rose-100 p-2 rounded-xl">
                    {error}
                  </p>
                )}

                <p className="text-[9px] text-stone-400 leading-relaxed max-w-xs">
                  A confirmação do Pix costuma ser instantânea. O aplicativo atualizará automaticamente assim que detectarmos o depósito.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
