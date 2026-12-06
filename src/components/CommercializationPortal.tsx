import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  CreditCard, 
  FileText, 
  Terminal, 
  Cpu, 
  CheckCircle, 
  Lock, 
  Unlock, 
  RefreshCw, 
  Copy, 
  Download, 
  DollarSign, 
  Coins, 
  Zap, 
  ShieldCheck, 
  Clock, 
  Settings as SettingsIcon, 
  LayoutDashboard, 
  Receipt, 
  Calendar, 
  Target, 
  TrendingUp, 
  Sparkles, 
  ShoppingCart, 
  ChevronRight, 
  UserCheck, 
  Percent, 
  Plus, 
  Trash2, 
  Eye, 
  Wrench, 
  AlertTriangle 
} from 'lucide-react';

interface CommercializationPortalProps {
  isAdmin?: boolean;
}

// Interfaces for our Admin Simulation state
interface SimulatedClient {
  id: string;
  name: string;
  email: string;
  status: 'trial' | 'active' | 'grace_period' | 'suspended';
  planType: 'Mensal' | 'Trimestral' | 'Anual';
  value: number;
  trialEndsAt: string;
  subscriptionExpiresAt: string;
  daysOverdue: number;
}

interface DiscountToken {
  id: string;
  code: string;
  discountPercent: number;
  validDays: number;
  usageCount: number;
  createdAt: string;
}

export default function CommercializationPortal({ isAdmin = false }: CommercializationPortalProps) {
  // If user is not admin, we do not show anything to respect customer boundaries
  if (!isAdmin) {
    return null;
  }

  const [isDevMode, setIsDevMode] = useState(false);
  const [activePortalTab, setActivePortalTab] = useState<'modules' | 'finance' | 'reorg' | 'collaboration_prop'>('modules');
  const [selectedModuleTab, setSelectedModuleTab] = useState<string>('saas');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Prices State (Super Admin configurable)
  const [planPrices, setPlanPrices] = useState(() => {
    const savedMonthly = localStorage.getItem('ff_price_monthly');
    const savedAnnual = localStorage.getItem('ff_price_annual');
    return {
      monthly: savedMonthly ? parseFloat(savedMonthly) : 19.90,
      quarterly: 39.90,
      annual: savedAnnual ? parseFloat(savedAnnual) : 149.90
    };
  });
  const [tempPrices, setTempPrices] = useState({ ...planPrices });
  const [pricesSaved, setPricesSaved] = useState(false);

  useEffect(() => {
    const handlePricesUpdate = () => {
      const savedMonthly = localStorage.getItem('ff_price_monthly');
      const savedAnnual = localStorage.getItem('ff_price_annual');
      const nextPrices = {
        monthly: savedMonthly ? parseFloat(savedMonthly) : 19.90,
        quarterly: 39.90,
        annual: savedAnnual ? parseFloat(savedAnnual) : 149.90
      };
      setPlanPrices(nextPrices);
      setTempPrices(nextPrices);
    };
    window.addEventListener('prices-updated', handlePricesUpdate);
    return () => window.removeEventListener('prices-updated', handlePricesUpdate);
  }, []);

  // Discount Tokens State
  const [discountTokens, setDiscountTokens] = useState<DiscountToken[]>([
    { id: 'tok-1', code: 'CASAL10', discountPercent: 10, validDays: 30, usageCount: 42, createdAt: '2026-06-10' },
    { id: 'tok-2', code: 'OFF30', discountPercent: 30, validDays: 15, usageCount: 15, createdAt: '2026-07-01' },
    { id: 'tok-3', code: 'PROMO50', discountPercent: 50, validDays: 7, usageCount: 8, createdAt: '2026-07-15' },
  ]);
  const [tokenCode, setTokenCode] = useState('');
  const [tokenDiscount, setTokenDiscount] = useState(20);
  const [tokenDays, setTokenDays] = useState(30);

  // Simulated Clients Database
  const [simulatedClients, setSimulatedClients] = useState<SimulatedClient[]>([
    { id: 'c-1', name: 'Renato Silvino', email: 'renato.silvino10@gmail.com', status: 'active', planType: 'Anual', value: 119.90, trialEndsAt: '2026-07-10', subscriptionExpiresAt: '2027-07-10', daysOverdue: 0 },
    { id: 'c-2', name: 'Talita Nantes', email: 'tanantes@gmail.com', status: 'active', planType: 'Mensal', value: 14.90, trialEndsAt: '2026-05-12', subscriptionExpiresAt: '2026-08-12', daysOverdue: 0 },
    { id: 'c-3', name: 'Thiago Souza', email: 'thiago.souza@gmail.com', status: 'grace_period', planType: 'Mensal', value: 14.90, trialEndsAt: '2026-06-11', subscriptionExpiresAt: '2026-07-14', daysOverdue: 2 },
    { id: 'c-4', name: 'Fernanda Lima', email: 'fernanda.lima@uol.com.br', status: 'suspended', planType: 'Trimestral', value: 39.90, trialEndsAt: '2026-04-01', subscriptionExpiresAt: '2026-07-10', daysOverdue: 6 },
    { id: 'c-5', name: 'Mateus Oliveira', email: 'mateus.oli@gmail.com', status: 'trial', planType: 'Mensal', value: 14.90, trialEndsAt: '2026-07-21', subscriptionExpiresAt: '2026-07-21', daysOverdue: 0 },
    { id: 'c-6', name: 'Juliana Pires', email: 'ju.pires@outlook.com', status: 'active', planType: 'Mensal', value: 14.90, trialEndsAt: '2026-06-30', subscriptionExpiresAt: '2026-07-30', daysOverdue: 0 },
  ]);

  // Client Simulation Actions
  const handleSimulatePayment = (clientId: string) => {
    setSimulatedClients(prev => prev.map(client => {
      if (client.id === clientId) {
        // Update to active, reset overdue, extend subscription expiry date by 30 days
        const currentDate = new Date();
        currentDate.setDate(currentDate.getDate() + 30);
        const nextExpiry = currentDate.toISOString().split('T')[0];
        return {
          ...client,
          status: 'active',
          daysOverdue: 0,
          subscriptionExpiresAt: nextExpiry
        };
      }
      return client;
    }));
    alert("Simulação de Pix Recebido efetuada com sucesso! O webhook respondeu com 200 OK e a conta foi estendida.");
  };

  const handleSimulateOverdue = (clientId: string) => {
    setSimulatedClients(prev => prev.map(client => {
      if (client.id === clientId) {
        return {
          ...client,
          status: 'grace_period',
          daysOverdue: 3,
          subscriptionExpiresAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };
      }
      return client;
    }));
  };

  const handleSimulateSuspension = (clientId: string) => {
    setSimulatedClients(prev => prev.map(client => {
      if (client.id === clientId) {
        return {
          ...client,
          status: 'suspended',
          daysOverdue: 6,
          subscriptionExpiresAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };
      }
      return client;
    }));
  };

  const handleSavePrices = (e: React.FormEvent) => {
    e.preventDefault();
    setPlanPrices({ ...tempPrices });
    
    // Save to localStorage so that landing page and other modules use updated pricing
    localStorage.setItem('ff_price_monthly', String(tempPrices.monthly));
    localStorage.setItem('ff_price_annual', String(tempPrices.annual));
    
    // Dispatch custom event to update other components instantly
    window.dispatchEvent(new Event('prices-updated'));

    setPricesSaved(true);
    setTimeout(() => setPricesSaved(false), 2000);
  };

  const handleCreateToken = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = tokenCode.trim().toUpperCase();
    if (!cleanCode) return;
    
    const newToken: DiscountToken = {
      id: `tok-${Date.now()}`,
      code: cleanCode,
      discountPercent: tokenDiscount,
      validDays: tokenDays,
      usageCount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setDiscountTokens(prev => [newToken, ...prev]);
    setTokenCode('');
    alert(`Token de Desconto ${cleanCode} gerado e ativado no banco de dados!`);
  };

  const handleDeleteToken = (id: string) => {
    setDiscountTokens(prev => prev.filter(t => t.id !== id));
  };

  // Modules Data Structure (disposição do menu do app)
  const appModules = [
    {
      id: 'planner',
      name: 'Planejamento de Contas',
      icon: Receipt,
      filename: 'AccountPlanner.tsx',
      req: 'Sistema multi-tenant de faturamento e fluxo de caixa planejado. As transações devem ser isoladas por ID de Workspace Familiar do casal. Suporte a lançamentos recorrentes parametrizados, transições de estado (Agendado, Pago, Atrasado), conciliação com saldo disponível real e replicação otimizada para os 12 meses do ano vigente de forma transacional.',
      prompt: `Você é um engenheiro de software sênior. Sua missão é implementar o isolamento multi-tenant seguro na funcionalidade "Planejamento de Contas" (/src/components/AccountPlanner.tsx).
1. Configure as query constraints do Firestore para filtrar lançamentos pelo 'workspaceUID' do casal, impedindo que dados vazem entre famílias.
2. Crie uma Cloud Function ou transação atômica que replique os lançamentos selecionados para todos os meses do ano, mantendo integridade nos saldos previstos.
3. Desenvolva rotas de faturamento que validem se o usuário tem permissão 'editor' ou 'admin' para adicionar, remover ou modificar transações.`
    },
    {
      id: 'dashboard',
      name: 'Painel Consolidado',
      icon: LayoutDashboard,
      filename: 'Dashboard.tsx',
      req: 'Módulo analítico central de faturamento. Consolidação gráfica e matemática de receitas, despesas (detalhadas e por subcategorias), fluxo de caixa, evolução histórica patrimonial mensal e metas de economia ativa. Exibição de avisos e pendências críticas baseadas no vencimento de faturas de clientes.',
      prompt: `Você é um desenvolvedor especialista em ciência de dados e React. Refatore o painel consolidado (/src/components/Dashboard.tsx) para otimizar a velocidade de renderização:
1. Implemente cálculos memoizados (useMemo) de agregação para receitas e despesas com caches inteligentes por workspace familiar.
2. Integre o painel de faturamento para que, caso o usuário esteja no período de carência (vencido há < 5 dias), seja exibido um banner de aviso personalizado no topo do dashboard solicitando a renovação por Pix.
3. Garanta que o gráfico histórico de faturamento mensal renderize dados agregados de forma rápida.`
    },
    {
      id: 'budgets',
      name: 'Orçamentos & Objetivos',
      icon: Target,
      filename: 'BudgetsAndGoals.tsx',
      req: 'Definição de tetos de gastos de despesas por categoria de faturamento e metas de economia ativa do casal. O sistema deve emitir notificações visuais urgentes caso o consumo atinja 80% ou 100% da categoria. Integração das metas de acumulação financeira com depósitos mensais reativos.',
      prompt: `Gere as melhorias do módulo de Orçamentos e Objetivos (/src/components/BudgetsAndGoals.tsx):
1. Integre notificações push ou disparos de email automatizados via webhook (como SendGrid/Firebase Functions) quando um casal atingir 85% do teto estipulado de alguma categoria de despesa.
2. Garanta isolamento multi-tenant no Firestore para limites e objetivos cadastrados por cada conta de casal.`
    },
    {
      id: 'calendar',
      name: 'Calendário de Contas',
      icon: Calendar,
      filename: 'FinancialCalendar.tsx',
      req: 'Visualização cronológica mensal em formato de calendário das faturas e lançamentos agendados da família. Filtros por status de quitação (Pago, Planejado) e responsáveis pelas contas, viabilizando o planejamento de caixa ao longo dos dias do mês de maneira prática.',
      prompt: `Desenvolva a automação para o Calendário de Contas (/src/components/FinancialCalendar.tsx):
1. Crie uma API no backend Express (/api/notifications/calendar-reminders) para rodar uma rotina cron diária às 08:00 AM.
2. Esta rotina consulta o Firestore por despesas a vencer no dia seguinte e envia alertas amigáveis por e-mail ou WhatsApp aos respectivos casais responsáveis pelas contas.
3. Garanta que o acesso seja verificado contra a validade da assinatura do usuário.`
    },
    {
      id: 'simulator',
      name: 'Simulador Família',
      icon: TrendingUp,
      filename: 'Simulator.tsx',
      req: 'Simulador interativo de investimentos (juros compostos), amortização imobiliária e projeções financeiras de aposentadoria ou compra de ativos do casal. Fornece relatórios detalhados de evolução anual para tomada de decisão conjunta.',
      prompt: `Implemente novas fórmulas no Simulador Família (/src/components/Simulator.tsx):
1. Crie simulações avançadas de tabela SAC e Price para amortização de financiamento habitacional, aplicando cálculo reativo em TypeScript.
2. Forneça o prompt completo para salvar cenários simulados favoritos diretamente no perfil do casal no Firestore, permitindo comparação de históricos.`
    },
    {
      id: 'proposals',
      name: 'Propostas de Tema',
      icon: Sparkles,
      filename: 'ThemeProposals.tsx',
      req: 'Painel de customização estética da aplicação. Permite a escolha e aplicação de temas modernos (Slate Warm, Clean, Dark, Cosmic, etc.) alterando dinamicamente variáveis de paleta globais persistidas para o usuário.',
      prompt: `Crie a arquitetura de temas premium (/src/components/ThemeProposals.tsx):
1. Restrinja a escolha de temas exclusivos de alta costura estética (ex: Cosmic Dark ou Royal Gold) apenas para casais assinantes com status 'active' no faturamento.
2. Salve a escolha do tema no perfil do usuário no Firestore e injete dinamicamente os tokens CSS em tempo real ao carregar o aplicativo.`
    },
    {
      id: 'shopping',
      name: 'Lista de Compras',
      icon: ShoppingCart,
      filename: 'ShoppingList.tsx',
      req: 'Lista colaborativa de compras de supermercado com sincronização em tempo real e reativa. Permite riscar itens, calcular custo parcial acumulado no carrinho de compras e armazenar históricos de compras mensais.',
      prompt: `Refatore a Lista de Compras (/src/components/ShoppingList.tsx) para suportar sincronização offline avançada:
1. Habilite persistência offline do Firestore (enableIndexedDbPersistence) para que o casal possa riscar itens no supermercado sem sinal de internet, sincronizando tudo reativamente assim que a rede retornar.
2. Crie validações que impeçam que usuários sem assinatura ativa possam compartilhar listas adicionais.`
    },
    {
      id: 'settings',
      name: 'Configurações Gerais',
      icon: SettingsIcon,
      filename: 'Settings.tsx',
      req: 'Módulo de governança administrativa e convite de membros do casal. Permite adicionar o e-mail do parceiro, configurar senhas manuais para controle de acessos discreto (Leitor, Editor, Administrador), limpar dados cadastrais e ativar a visão administrativa do proprietário.',
      prompt: `Refatore a governança familiar em Configurações (/src/components/Settings.tsx):
1. Implemente o sistema completo de convites onde um usuário Admin envia uma solicitação para vincular a conta do parceiro por e-mail.
2. Escreva as regras de segurança do Firestore (firestore.rules) para validar o Role-Based Access Control (RBAC) para operações em lote, protegendo dados familiares com robustez absoluta.`
    },
    {
      id: 'saas',
      name: 'Gestão de Faturamento / SaaS',
      icon: Coins,
      filename: 'CommercializationPortal.tsx',
      req: 'Módulo mestre de monetização. Controla o ciclo de faturamento e carência de assinatura ativa. Em caso de atraso na renovação Pix, concede carência automática de até 5 dias ativos com banner de alerta. No 6º dia, inativa o status da conta e redireciona ao Paywall amigável reativo.',
      prompt: `Você é um engenheiro sênior especialista em integrações SaaS e Firestore.
Desenvolva a lógica completa de faturamento com carência ativa de 5 dias no ecossistema:
1. Crie rotas de Webhook (/api/payments/webhook) no Express de forma idempotente.
2. Se o pagamento do plano expirar (vencimento do faturamento), implemente a carência reativa no frontend: permita acesso normal com banner de aviso até o 5º dia. No 6º dia sem Pix liquidado, mude o status do usuário para 'suspended' e redirecione para o Paywall seguro com QR Code de pagamento.`
    },
    {
      id: 'collaboration',
      name: 'Convite & Colaboração Segura',
      icon: UserCheck,
      filename: 'CollaborationManagement.tsx',
      req: 'Módulo de Gestão de Parceiros e Colaboradores em ambiente segregado. Permite ao usuário principal (assinante proprietário do workspace) convidar ou cadastrar uma segunda pessoa para colaborar no mesmo ambiente financeiro. O assinante principal tem controle total para gerenciar o vínculo, com permissões exclusivas para excluir o segundo usuário a qualquer momento e registrar um novo colaborador. O fluxo garante isolamento multi-tenant absoluto via Firestore Security Rules, impedindo acessos não autorizados entre workspaces familiares.',
      prompt: `Você é um Arquiteto de Software Sênior especialista em segurança Firebase/Firestore e modelagem multi-tenant.
Sua missão é desenvolver a arquitetura e implementar a funcionalidade de "Convite & Colaboração Segura" no sistema Casal Finanças.

Siga rigorosamente as diretrizes abaixo:

1. MODELAGEM DE DADOS (FIRESTORE):
- Cada casal possui um "workspace" único armazenado em uma coleção "workspaces/{workspaceId}".
- O documento do workspace contém: "ownerUid" (UID do usuário principal assinante), "partnerEmail" (E-mail da pessoa convidada/cadastrada), "partnerUid" (UID do parceiro após realizar o cadastro/login), e "status" ('active', 'pending').
- Na coleção "users/{uid}", salvamos o perfil de cada usuário com o campo "workspaceId", que aponta para o workspace compartilhado correspondente.

2. FLUXO DE CONVITE FLUIDO E INTUITIVO:
- Etapa 1 (Envio): O cliente principal (assinante) insere o e-mail da segunda pessoa na interface de Configurações / Colaboração. Isso cria/atualiza o documento do workspace definindo "partnerEmail".
- Etapa 2 (Vínculo automático e seguro): Quando a segunda pessoa se autentica no sistema (via Google Login ou outro método), o sistema verifica se há um workspace onde o "partnerEmail" corresponde ao e-mail dela. Se sim, atualiza automaticamente o campo "partnerUid" com o UID do novo usuário e grava o correspondente "workspaceId" no perfil dele em "users/{partnerUid}".
- Etapa 3 (Exclusão pelo Assinante): O cliente principal tem o botão de "Excluir Parceiro". Ao clicar, o sistema desvincula o parceiro: limpa os campos "partnerEmail" e "partnerUid" do workspace, e define o "workspaceId" no perfil do parceiro de volta para um workspace individual ou null, removendo seu acesso instantaneamente.

3. REGRAS DE SEGURANÇA (FIRESTORE.RULES):
- As regras devem validar o acesso baseando-se no ID do workspace:
  match /workspaces/{workspaceId} {
    allow read: if request.auth != null && (resource.data.ownerUid == request.auth.uid || resource.data.partnerUid == request.auth.uid);
    allow create: if request.auth != null;
    allow update: if request.auth != null && resource.data.ownerUid == request.auth.uid; // Somente o proprietário assinante pode gerenciar convites ou excluir o parceiro
    allow delete: if false; // Prevenir remoção acidental do workspace mestre
  }
  
  match /transactions/{transactionId} {
    allow read, write: if request.auth != null && 
      get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
      get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.partnerUid == request.auth.uid;
  }

4. COMPONENTE DE INTERFACE (REACT + TAILWIND):
- Crie um painel visualmente impecável em "CollaborationManagement.tsx". Se nenhum parceiro estiver cadastrado, exibe um estado vazio convidativo com um campo de input elegante para o e-mail do parceiro e botão "Enviar Convite".
- Se houver parceiro cadastrado ou convite pendente, exibe um card com o e-mail do parceiro, badge de status ("Pendente" ou "Ativo"), data do convite, e o botão de perigo "Remover Acesso" visível apenas para o assinante principal.`
    }
  ];

  // Master Prompt to Reorganize Admin vs Client
  const reorgPromptText = `Você é um Arquiteto de Software Full-Stack especialista em arquitetura SaaS multitenant.
Sua missão é desenvolver o plano completo de refatoração para reorganizar a estrutura de arquivos e roteamento da aplicação "Casal Finanças", separando rigidamente os recursos e telas acessíveis pelo Cliente Final daqueles reservados exclusivamente para o Super Admin (Owner).

Siga os seguintes critérios arquiteturais:

1. REESTRUTURAÇÃO DE DIRETÓRIOS E ROTAS:
- Isolar o código em subdiretórios específicos sob \`/src\`:
  * \`/src/components/admin/*\`: Contendo painéis de faturamento, métricas financeiras consolidadas (MRR, Churn), controle de licenças de clientes, gerenciador de preços de assinatura e gerador de cupons de desconto.
  * \`/src/components/client/*\`: Contendo as ferramentas funcionais padrão (Planner, Dashboard, ShoppingList, Simulator, etc.).
- No arquivo de roteamento ou controlador de renderização principal (\`App.tsx\`), criar um sistema de rotas protegidas (Protected Routes / Navigation Guards):
  * Se o usuário não estiver autenticado -> Redirecionar para Landing Page pública com Paywall de Planos.
  * Se o usuário estiver logado e seu e-mail constar na lista de Super Admins (ex: \`renato.silvino10@gmail.com\`) -> Liberar no menu lateral o link para o "Painel Admin & Faturamento" e ativar controle completo.
  * Se o usuário for cliente comum -> Exibir exclusivamente o menu do cliente. Bloquear qualquer tentativa de acesso manual a rotas ou renderizações de admin.

2. SEGURANÇA NO BANCO DE DADOS (FIRESTORE.RULES):
- Garantir que apenas o Super Admin possa consultar a coleção global de todos os usuários cadastrados e emitir tokens de desconto.
- Escrever regras de segurança robustas no \`firestore.rules\` impedindo que clientes finais modifiquem seu próprio status de pagamento ou data de vencimento. Alterações de faturamento devem ser de escrita exclusiva via SDK do servidor (Admin SDK) acionada de forma segura pelos Webhooks de pagamento.

3. ENDPOINTS EXCLUSIVOS DO SERVIDOR:
- Proteger rotas de API Express como \`/api/admin/*\` utilizando um middleware de autorização robusto que valida o JWT token ou as credenciais de autenticação do Firebase Admin, assegurando que apenas o e-mail do proprietário possa alterar preços de planos, listar faturamento geral ou criar cupons.

Forneça o plano de migração, a nova estrutura de árvore do projeto e todos os trechos de código TypeScript necessários para realizar essa transição segura e sem falhas operacionais.`;

  const currentModule = appModules.find(m => m.id === selectedModuleTab) || appModules[0];

  const copyPrompt = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  // Dynamic calculations for our Simulated dashboard
  const billingSummary = {
    mrr: simulatedClients.reduce((acc, c) => c.status === 'active' ? acc + (c.value / (c.planType === 'Anual' ? 12 : c.planType === 'Trimestral' ? 3 : 1)) : acc, 0),
    activeCount: simulatedClients.filter(c => c.status === 'active').length,
    graceCount: simulatedClients.filter(c => c.status === 'grace_period').length,
    suspendedCount: simulatedClients.filter(c => c.status === 'suspended').length,
    trialCount: simulatedClients.filter(c => c.status === 'trial').length,
  };

  const generatePDFForModule = (moduleData: typeof appModules[0]) => {
    setGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const primaryColor = [74, 74, 53]; // #4A4A35 (Slate Warm)
      const accentColor = [193, 102, 74]; // #C1664A (Terra Cota)
      const darkColor = [31, 41, 55]; // #1F2937
      const lightGray = [235, 233, 224]; // #EBE9E0

      let yPos = 20;
      const marginX = 20;
      const pageWidth = 210;
      const maxLineWidth = pageWidth - (marginX * 2);

      const drawHeader = () => {
        doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.setLineWidth(0.3);
        doc.line(marginX, 15, pageWidth - marginX, 15);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(140, 138, 123);
        doc.text(`Requisitos Funcionais - ${moduleData.name}`, marginX, 11);
        doc.text('Confidencial - Visão do Proprietário', pageWidth - marginX - 52, 11);
      };

      const addParagraph = (text: string, fontSize = 10, fontStyle = 'normal', color = darkColor, spacing = 6) => {
        doc.setFont('helvetica', fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        const lines = doc.splitTextToSize(text, maxLineWidth);
        
        lines.forEach((line: string) => {
          if (yPos > 275) {
            doc.addPage();
            drawHeader();
            yPos = 35;
          }
          doc.text(line, marginX, yPos);
          yPos += fontSize * 0.45 + 1.5;
        });
        yPos += spacing - (fontSize * 0.45 + 1.5);
      };

      const addHeading = (text: string, level = 1, spacingBefore = 4, spacingAfter = 4) => {
        yPos += spacingBefore;
        if (yPos > 260) {
          doc.addPage();
          drawHeader();
          yPos = 35;
        }

        let fontSize = 12;
        let color = primaryColor;
        let style = 'bold';

        if (level === 1) {
          fontSize = 15;
          color = accentColor;
        } else if (level === 2) {
          fontSize = 12;
          color = primaryColor;
        }

        doc.setFont('helvetica', style);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(text, marginX, yPos);
        yPos += fontSize * 0.45 + 2.5;
        yPos += spacingAfter - (fontSize * 0.45 + 2.5);
      };

      // Title Box
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 40, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(255, 255, 255);
      doc.text('DOCUMENTO DE REQUISITOS', marginX, 20);
      doc.setFontSize(14);
      doc.text(`Módulo: ${moduleData.name} (${moduleData.filename})`, marginX, 29);

      yPos = 55;

      // Metadata block
      doc.setFillColor(250, 249, 245);
      doc.rect(marginX - 2, yPos - 5, maxLineWidth + 4, 25, 'F');
      doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.rect(marginX - 2, yPos - 5, maxLineWidth + 4, 25, 'D');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('Projeto:', marginX + 3, yPos + 2);
      doc.text('Arquivo Alvo:', marginX + 3, yPos + 8);
      doc.text('Autor de Referência:', marginX + 3, yPos + 14);

      doc.setFont('helvetica', 'normal');
      doc.text('Casal Finanças SaaS - Produção Comercial', marginX + 45, yPos + 2);
      doc.setFont('helvetica', 'bold');
      doc.text(`/src/components/${moduleData.filename}`, marginX + 45, yPos + 8);
      doc.setFont('helvetica', 'normal');
      doc.text('Renato Silvino (Super Admin / Owner)', marginX + 45, yPos + 14);

      yPos = 90;

      addHeading('1. Especificação de Requisitos Funcionais', 1, 0, 3);
      addParagraph(moduleData.req);

      addHeading('2. Regras de Isolamento de Dados (Multi-Tenant)', 1, 4, 3);
      addParagraph('Para comercializar o produto Casal Finanças de forma segura, o sistema deve isolar estritamente todas as operações do banco de dados utilizando um identificador único de workspace (workspaceUID) gerado para cada casal. Usuários não autorizados ou sem assinatura ativa devem ter acesso de leitura e gravação bloqueados no Firestore.');
      addParagraph('• Operações de leitura: filtradas de forma que o casal veja apenas os lançamentos que lhes pertencem.');
      addParagraph('• Operações de gravação: as regras do Firestore devem garantir que o campo "workspaceUID" coincida com o workspace atribuído ao usuário logado.');

      addHeading('3. Automação e Faturamento SaaS Associado', 1, 4, 3);
      addParagraph('Toda transação ou recurso gerado através deste componente no frontend deve validar a vigência do faturamento recorrente. Usuários ativos desfrutam de total flexibilidade. Usuários expirados há mais de 5 dias são interceptados por um Paywall seguro, congelando qualquer modificação de dados.');

      addHeading('4. Prompt de Engenharia para Codificação Directa', 1, 4, 3);
      addParagraph(moduleData.prompt, 9.5, 'normal', [80, 80, 80], 5);

      yPos += 15;
      if (yPos > 260) {
        doc.addPage();
        drawHeader();
        yPos = 35;
      }
      doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.line(marginX, yPos, pageWidth - marginX, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 100, 100);
      doc.text('Documento gerado programaticamente para fins de auditoria técnica e escalabilidade SaaS.', marginX, yPos);

      doc.save(`Requisitos_${moduleData.id}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Erro ao exportar PDF.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  const generateMasterPDF = () => {
    setGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const primaryColor = [74, 74, 53];
      const accentColor = [193, 102, 74];
      const darkColor = [31, 41, 55];
      const lightGray = [235, 233, 224];

      let yPos = 20;
      const marginX = 20;
      const pageWidth = 210;
      const maxLineWidth = pageWidth - (marginX * 2);

      const drawHeader = () => {
        doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.setLineWidth(0.3);
        doc.line(marginX, 15, pageWidth - marginX, 15);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(140, 138, 123);
        doc.text('Casal Finanças - Master SaaS Specifications', marginX, 11);
        doc.text('Confidencial - Propriedade Administrativa', pageWidth - marginX - 60, 11);
      };

      const addParagraph = (text: string, fontSize = 9.5, fontStyle = 'normal', color = darkColor, spacing = 5) => {
        doc.setFont('helvetica', fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        const lines = doc.splitTextToSize(text, maxLineWidth);
        
        lines.forEach((line: string) => {
          if (yPos > 270) {
            doc.addPage();
            drawHeader();
            yPos = 35;
          }
          doc.text(line, marginX, yPos);
          yPos += fontSize * 0.45 + 1.2;
        });
        yPos += spacing - (fontSize * 0.45 + 1.2);
      };

      const addHeading = (text: string, level = 1, spacingBefore = 4, spacingAfter = 4) => {
        yPos += spacingBefore;
        if (yPos > 260) {
          doc.addPage();
          drawHeader();
          yPos = 35;
        }

        let fontSize = 11;
        let color = primaryColor;

        if (level === 1) {
          fontSize = 14;
          color = accentColor;
        } else if (level === 2) {
          fontSize = 11.5;
          color = primaryColor;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(text, marginX, yPos);
        yPos += fontSize * 0.45 + 2;
        yPos += spacingAfter - (fontSize * 0.45 + 2);
      };

      // Cover Page
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 55, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24);
      doc.setTextColor(255, 255, 255);
      doc.text('MASTER SAAS SPECIFICATION', marginX, 22);
      doc.setFontSize(14);
      doc.text('Manual de Requisitos de Todas as Funcionalidades e Escopo SaaS', marginX, 34);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.text('Casal Finanças - Comercialização Integral e Faturamento Automático', marginX, 42);

      yPos = 70;
      addHeading('1. Introdução e Filosofia SaaS', 1, 0, 3);
      addParagraph('Este documento reúne os requisitos funcionais de arquitetura para todas as funcionalidades integradas no sistema Casal Finanças, dispostas exatamente conforme a árvore de navegação e menu da aplicação.');
      addParagraph('O projeto foi concebido para possuir risco de caixa fixo nulo (zero mensalidades para o owner), automatizando em 100% o ciclo de vida do cliente final por meio de alertas inteligentes de carência de 5 dias após vencimento e redirecionamento de segurança a um paywall com liquidação Pix nativa.');

      appModules.forEach((m) => {
        addHeading(`Módulo: ${m.name} (${m.filename})`, 2, 6, 2.5);
        addParagraph(`ID Estrutural: ${m.id}`, 8.5, 'bold', accentColor);
        addParagraph(`Descrição Funcional: ${m.req}`);
        addParagraph(`Prompt de Engenharia associado:`, 8.5, 'italic', [100, 100, 100], 1.5);
        addParagraph(m.prompt, 8, 'normal', [100, 100, 100], 3);
      });

      addHeading('2. Governança e Regras de Segurança Multi-Tenant', 1, 8, 3);
      addParagraph('O sistema deve barrar consultas cruzadas entre diferentes contas familiares. O controle baseia-se em workspaceUID registrado em cada documento na coleção /users. O proprietário (Super Admin) detém a visão exclusiva de administração financeira.');

      yPos += 12;
      if (yPos > 260) {
        doc.addPage();
        drawHeader();
        yPos = 35;
      }
      doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.line(marginX, yPos, pageWidth - marginX, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.text('Manual Master do Proprietário. Casal Finanças S/A.', marginX, yPos);

      doc.save('Manual_Especificacoes_SaaS_Master.pdf');
    } catch (e) {
      console.error(e);
      alert("Erro ao exportar manual master.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  const generateCollaborationProposalPDF = () => {
    setGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const primaryColor = [74, 74, 53]; // #4A4A35 (Slate Warm)
      const accentColor = [193, 102, 74]; // #C1664A (Terra Cota)
      const darkColor = [31, 41, 55]; // #1F2937
      const lightGray = [235, 233, 224]; // #EBE9E0

      let yPos = 20;
      const marginX = 20;
      const pageWidth = 210;
      const maxLineWidth = pageWidth - (marginX * 2);

      const drawHeader = () => {
        doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.setLineWidth(0.3);
        doc.line(marginX, 15, pageWidth - marginX, 15);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(140, 138, 123);
        doc.text('Casal Finanças - Proposta de Colaboração Segura', marginX, 11);
        doc.text('Confidencial - Especificações Técnicas', pageWidth - marginX - 58, 11);
      };

      const addParagraph = (text: string, fontSize = 9.5, fontStyle = 'normal', color = darkColor, spacing = 5) => {
        doc.setFont('helvetica', fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        const lines = doc.splitTextToSize(text, maxLineWidth);
        
        lines.forEach((line: string) => {
          if (yPos > 270) {
            doc.addPage();
            drawHeader();
            yPos = 35;
          }
          doc.text(line, marginX, yPos);
          yPos += fontSize * 0.45 + 1.2;
        });
        yPos += spacing - (fontSize * 0.45 + 1.2);
      };

      const addHeading = (text: string, level = 1, spacingBefore = 4, spacingAfter = 4) => {
        yPos += spacingBefore;
        if (yPos > 260) {
          doc.addPage();
          drawHeader();
          yPos = 35;
        }

        let fontSize = 11;
        let color = primaryColor;

        if (level === 1) {
          fontSize = 14;
          color = accentColor;
        } else if (level === 2) {
          fontSize = 11.5;
          color = primaryColor;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(text, marginX, yPos);
        yPos += fontSize * 0.45 + 2;
        yPos += spacingAfter - (fontSize * 0.45 + 2);
      };

      // Cover Page / Title Block
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 55, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text('PROPOSTA DE COLABORAÇÃO SEGURA', marginX, 22);
      doc.setFontSize(13);
      doc.text('Arquitetura Multi-Tenant para Compartilhamento de Workspace', marginX, 34);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.text('Sistema Casal Finanças - Solução de Segurança e Onboarding Fluido', marginX, 42);

      yPos = 70;
      addHeading('1. Visão Geral da Funcionalidade', 1, 0, 3);
      addParagraph('A funcionalidade de Colaboração Segura permite que o cliente principal (assinante proprietário de faturamento) convide ou cadastre mais uma pessoa para colaborar ativamente no planejamento doméstico do mesmo casal. O assinante detém controle exclusivo absoluto para gerenciar o vínculo, remover o acesso a qualquer instante e registrar um novo e-mail parceiro quando desejar.');

      addHeading('2. Estrutura de Coleções (Firestore)', 1, 6, 3);
      addParagraph('Para segregar os ambientes com total integridade, dividimos os dados em coleções relacionais seguras no Firestore:');
      addParagraph('• Coleção /workspaces/{workspaceId}: Contém o proprietário ("ownerUid", "ownerEmail"), o convidado ("partnerEmail", "partnerUid" após registro) e o status do vínculo ("pending", "active").');
      addParagraph('• Coleção /users/{uid}: Perfis dos usuários mapeando seu respectivo "workspaceId" ativo e a função no sistema ("role" como "owner" ou "partner").');
      addParagraph('• Coleções /transactions, /categories e /goals: Cada documento de dados financeiros deve conter o campo "workspaceId" em vez de IDs de usuários isolados.');

      addHeading('3. Jornada de Uso & Onboarding Fluido', 1, 6, 3);
      addParagraph('• Cadastro do Convite: O proprietário insere o e-mail do parceiro. O status é gravado como "pending" no workspace compartilhado.');
      addParagraph('• Automação de Entrada: Ao logar, a aplicação intercepta se o e-mail do parceiro logado corresponde ao convite pendente. Se sim, apresenta um convite visual elegante na tela. Ao aceitar, o UID do parceiro é associado e o workspace compartilhado é ativado.');
      addParagraph('• Revogação do Acesso: O assinante principal clica em "Remover Acesso". O sistema limpa os campos de parceiro no workspace e reconfigura o perfil do convidado para um workspace individual vazio, revogando seu acesso em tempo real via Firestore Security Rules.');

      addHeading('4. Regras de Segurança do Banco de Dados (Firestore.rules)', 1, 6, 3);
      addParagraph('As regras de segurança bloqueiam qualquer acesso cruzado de dados entre diferentes casais. O acesso a lançamentos e metas é permitido apenas se o usuário for o owner ou partner do workspace de destino:', 9.5, 'normal', darkColor, 2);
      
      const rulesSnippet = `match /workspaces/{workspaceId} {
  allow read: if request.auth != null && (resource.data.ownerUid == request.auth.uid || resource.data.partnerUid == request.auth.uid);
  allow create: if request.auth != null;
  allow update: if request.auth != null && resource.data.ownerUid == request.auth.uid;
  allow delete: if false;
}
match /transactions/{transactionId} {
  allow read, write: if request.auth != null && (
    get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
    get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
  );
}`;
      addParagraph(rulesSnippet, 8, 'normal', [100, 100, 100], 4);

      addHeading('5. Prompt de Implementação para IA (Master Blueprint)', 1, 6, 3);
      const blueprintPrompt = `Você é um engenheiro sênior de Firebase/React. Desenvolva o painel de colaboração em "CollaborationManagement.tsx":
1. Caso não exista parceiro associado (campo "partnerEmail" vazio), exiba um formulário minimalista para cadastrar o e-mail do parceiro.
2. Caso exista, apresente um card contendo o e-mail e status ("Aguardando Registro" ou "Ativo") com botão "Remover Acesso" de cor vermelho suave visível apenas para o assinante principal.
3. Garanta que na remoção, os dados "partnerEmail" e "partnerUid" sejam limpos e o workspaceId do parceiro seja resetado para desvincular seu acesso de forma segura e instantânea.`;
      addParagraph(blueprintPrompt, 8.5, 'italic', [80, 80, 80], 4);

      yPos += 12;
      if (yPos > 260) {
        doc.addPage();
        drawHeader();
        yPos = 35;
      }
      doc.setDrawColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.line(marginX, yPos, pageWidth - marginX, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.text('Proposta de Colaboração Multi-User Segura. Casal Finanças.', marginX, yPos);

      doc.save('Proposta_Colaboracao_Segura_Prompt.pdf');
    } catch (e) {
      console.error(e);
      alert("Erro ao exportar proposta em PDF.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm mb-6 mt-6 overflow-hidden" id="commercialization-portal-view">
      {/* Header */}
      <div className="border-b border-[#F5F4EF] pb-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600/10 text-indigo-700 text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Área do Proprietário (Super Admin)
            </span>
            <span className="bg-amber-600/10 text-amber-700 text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              Visão de Desenvolvimento Ativa
            </span>
          </div>
          <h3 className="text-lg font-serif font-bold text-[#4A4A35] mt-1.5 flex items-center gap-2">
            <span className="p-1 rounded-lg bg-indigo-600/10 text-indigo-700">
              <Coins className="w-4 h-4" />
            </span>
            Portal SaaS: Engenharia de Monetização &amp; Configurações
          </h3>
          <p className="text-xs text-[#8C8A7B] mt-0.5">
            Gerencie requisitos de todos os módulos do menu, acesse ferramentas financeiras de super admin e configure cupons ou planos.
          </p>
        </div>

        {/* Master Trigger */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDevMode(!isDevMode)}
            className={`px-3.5 py-2 text-[11px] font-black rounded-xl shadow-3xs flex items-center gap-1.5 transition-all cursor-pointer ${
              isDevMode 
                ? 'bg-indigo-600 text-white' 
                : 'bg-stone-100 text-stone-700 border border-stone-200'
            }`}
          >
            {isDevMode ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                Fechar Visão de Desenvolvimento
              </>
            ) : (
              <>
                <Wrench className="w-3.5 h-3.5" />
                Ativar Visão de Desenvolvimento
              </>
            )}
          </button>
        </div>
      </div>

      {!isDevMode ? (
        <div className="p-8 text-center bg-stone-50 border border-stone-200 rounded-[1.5rem] max-w-lg mx-auto my-4 space-y-3">
          <Wrench className="w-8 h-8 text-indigo-600 mx-auto" />
          <h4 className="text-sm font-bold text-stone-800 font-sans">Mecanismos SaaS de Produção Ocultos</h4>
          <p className="text-xs text-stone-600 leading-relaxed font-sans">
            Você está logado como proprietário do sistema. Clique no botão acima para abrir os painéis administrativos, simuladores de faturamento real de clientes, geradores de cupons e especificações técnicas de todos os módulos.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Portal View Tabs Selection */}
          <div className="flex border-b border-[#EDECDF] pb-0.5 gap-1 overflow-x-auto">
            <button
              onClick={() => setActivePortalTab('modules')}
              className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activePortalTab === 'modules'
                  ? 'border-indigo-600 text-indigo-700 font-black'
                  : 'border-transparent text-[#8C8A7B] hover:text-indigo-600'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              Requisitos por Módulo do App
            </button>
            <button
              onClick={() => setActivePortalTab('finance')}
              className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activePortalTab === 'finance'
                  ? 'border-indigo-600 text-indigo-700 font-black'
                  : 'border-transparent text-[#8C8A7B] hover:text-indigo-600'
              }`}
            >
              <Coins className="w-4 h-4" />
              Painel Financeiro &amp; Cupons (Super Admin)
            </button>
            <button
              onClick={() => setActivePortalTab('reorg')}
              className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activePortalTab === 'reorg'
                  ? 'border-indigo-600 text-indigo-700 font-black'
                  : 'border-transparent text-[#8C8A7B] hover:text-indigo-600'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Prompt de Reorganização de Acesso
            </button>
            <button
              onClick={() => setActivePortalTab('collaboration_prop')}
              className={`px-4 py-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activePortalTab === 'collaboration_prop'
                  ? 'border-indigo-600 text-indigo-700 font-black'
                  : 'border-transparent text-[#8C8A7B] hover:text-indigo-600'
              }`}
            >
              <UserCheck className="w-4 h-4 text-emerald-600" />
              Proposta de Colaboração (PDF)
            </button>
          </div>

          {/* Tab 1: Modules and Requirements */}
          {activePortalTab === 'modules' && (
            <div className="space-y-6">
              {/* Top Global action */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-indigo-50 border border-indigo-100 p-4 rounded-2xl gap-3">
                <div className="text-xs text-indigo-900 leading-relaxed">
                  <span className="font-extrabold block text-indigo-950">Especificações Completas da Aplicação</span>
                  Exporte o manual completo englobando todos os módulos funcionais em um único arquivo PDF corporativo para arquivamento.
                </div>
                <button
                  type="button"
                  onClick={generateMasterPDF}
                  disabled={generatingPdf}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {generatingPdf ? 'Gerando...' : 'Exportar Manual Master (PDF)'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Modules menu selector - Reflete o menu real do aplicativo */}
                <div className="lg:col-span-4 bg-[#FAF9F5] p-3 rounded-2xl border border-[#EDECDF] space-y-1">
                  <span className="block text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] px-3 mb-2">
                    Módulos Cadastrados
                  </span>
                  {appModules.map((m) => {
                    const IconComponent = m.icon;
                    const isSelected = selectedModuleTab === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedModuleTab(m.id)}
                        className={`w-full py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-between text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white font-black shadow-2xs'
                            : 'text-[#4A4A35] hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <IconComponent className="w-4 h-4 shrink-0" />
                          <span className="truncate">{m.name}</span>
                        </div>
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-stone-400'}`} />
                      </button>
                    );
                  })}
                </div>

                {/* Requirements & Prompt Area */}
                <div className="lg:col-span-8 bg-[#FAF9F5] border border-[#EDECDF] p-5 rounded-2xl flex flex-col justify-between space-y-4">
                  {/* Title and PDF download */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[#EDECDF] pb-3">
                    <div>
                      <h4 className="text-sm font-black text-indigo-950 font-serif">
                        {currentModule.name}
                      </h4>
                      <p className="text-[11px] text-stone-500 font-mono mt-0.5">
                        Arquivo alvo: {currentModule.filename}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => generatePDFForModule(currentModule)}
                      className="px-3 py-1.5 bg-[#4A4A35] hover:bg-stone-800 text-white rounded-lg text-[10px] font-black shadow-3xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Exportar PDF Requisitos
                    </button>
                  </div>

                  {/* Document specifications on-screen */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#C1664A] block">
                        Requisito Funcional SaaS Detalhado:
                      </span>
                      <p className="text-xs text-stone-700 leading-relaxed bg-white p-3.5 rounded-xl border border-[#EDECDF] shadow-3xs">
                        {currentModule.req}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                          <Terminal className="w-3.5 h-3.5" />
                          Prompt Técnico de Codificação SaaS:
                        </span>
                        <button
                          type="button"
                          onClick={() => copyPrompt(currentModule.prompt)}
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                            copiedPrompt 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700'
                          }`}
                        >
                          {copiedPrompt ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              Copiado!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copiar Prompt
                            </>
                          )}
                        </button>
                      </div>
                      <div className="bg-[#1F2937] text-stone-200 p-4 rounded-xl font-mono text-[10px] leading-relaxed max-h-[160px] overflow-y-auto border border-stone-800">
                        {currentModule.prompt}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Admin Financial Controls & Coupons */}
          {activePortalTab === 'finance' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Revenue metrics cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] block leading-none">MRR Estimado</span>
                  <span className="text-lg font-serif font-black text-[#4A4A35] block mt-2 text-indigo-700">
                    R$ {billingSummary.mrr.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[9px] text-stone-500 font-semibold block mt-0.5">Assinaturas Ativas</span>
                </div>

                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] block leading-none">Clientes Ativos</span>
                  <span className="text-xl font-serif font-black text-emerald-700 block mt-1.5">
                    {billingSummary.activeCount}
                  </span>
                  <span className="text-[9px] text-emerald-600 font-bold block mt-0.5">Mensalidade Quitada</span>
                </div>

                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] block leading-none">Em Carência</span>
                  <span className="text-xl font-serif font-black text-amber-700 block mt-1.5">
                    {billingSummary.graceCount}
                  </span>
                  <span className="text-[9px] text-amber-600 font-bold block mt-0.5">Tolerância 5 Dias Ativa</span>
                </div>

                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] block leading-none">Inadimplentes</span>
                  <span className="text-xl font-serif font-black text-rose-700 block mt-1.5">
                    {billingSummary.suspendedCount}
                  </span>
                  <span className="text-[9px] text-rose-600 font-bold block mt-0.5">Acesso Suspenso</span>
                </div>

                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center col-span-2 md:col-span-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] block leading-none">Em Período de Testes</span>
                  <span className="text-xl font-serif font-black text-slate-700 block mt-1.5">
                    {billingSummary.trialCount}
                  </span>
                  <span className="text-[9px] text-stone-500 font-semibold block mt-0.5">Trial de 7 dias ativo</span>
                </div>
              </div>

              {/* Grid with Pricing adjustments + Coupons + Client table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Configuration Columns: Prices + Coupons */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Edit Plan Prices */}
                  <div className="bg-[#FAF9F5] border border-[#EDECDF] p-5 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider border-b border-[#EDECDF] pb-2 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-[#C1664A]" />
                      Ajustar Preço dos Planos
                    </h4>

                    <form onSubmit={handleSavePrices} className="space-y-3">
                      <div>
                        <label className="block text-[9.5px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Plano Mensal (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={tempPrices.monthly}
                          onChange={(e) => setTempPrices({ ...tempPrices, monthly: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-3 text-xs font-semibold outline-none focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Plano Trimestral (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={tempPrices.quarterly}
                          onChange={(e) => setTempPrices({ ...tempPrices, quarterly: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-3 text-xs font-semibold outline-none focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Plano Anual (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={tempPrices.annual}
                          onChange={(e) => setTempPrices({ ...tempPrices, annual: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-3 text-xs font-semibold outline-none focus:border-indigo-600"
                        />
                      </div>

                      <button
                        type="submit"
                        className={`w-full py-2 rounded-xl text-xs font-black text-white transition-all cursor-pointer ${
                          pricesSaved ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                      >
                        {pricesSaved ? 'Preços Salvos com Sucesso!' : 'Salvar Novos Preços'}
                      </button>
                    </form>
                  </div>

                  {/* Discount Tokens Generator */}
                  <div className="bg-[#FAF9F5] border border-[#EDECDF] p-5 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider border-b border-[#EDECDF] pb-2 flex items-center gap-1.5">
                      <Percent className="w-4 h-4 text-emerald-600" />
                      Tokens de Desconto Ativos
                    </h4>

                    <form onSubmit={handleCreateToken} className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Código</label>
                          <input
                            type="text"
                            placeholder="CASAL20"
                            value={tokenCode}
                            onChange={(e) => setTokenCode(e.target.value)}
                            className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-2.5 text-xs font-bold outline-none uppercase focus:border-indigo-600"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Desconto (%)</label>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={tokenDiscount}
                            onChange={(e) => setTokenDiscount(parseInt(e.target.value) || 20)}
                            className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-2.5 text-xs font-semibold outline-none focus:border-indigo-600"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-black uppercase tracking-wider text-[#8C8A7B] mb-1">Validade (Dias)</label>
                        <select
                          value={tokenDays}
                          onChange={(e) => setTokenDays(parseInt(e.target.value))}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-2.5 text-xs font-semibold outline-none focus:border-indigo-600 cursor-pointer"
                        >
                          <option value={7}>7 dias corridos</option>
                          <option value={15}>15 dias corridos</option>
                          <option value={30}>30 dias corridos</option>
                          <option value={90}>90 dias corridos</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Gerar Novo Token
                      </button>
                    </form>

                    {/* Active tokens ledger list */}
                    <div className="space-y-1.5 max-h-[150px] overflow-y-auto pt-2 border-t border-[#EDECDF]">
                      {discountTokens.map((tok) => (
                        <div key={tok.id} className="bg-white p-2 rounded-lg border border-[#EDECDF] flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-black text-indigo-700">{tok.code}</span>
                            <span className="text-[9.5px] text-stone-500 ml-2">-{tok.discountPercent}%</span>
                            <div className="text-[9px] text-stone-400 mt-0.5">Uso: {tok.usageCount}x | Val: {tok.validDays}d</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteToken(tok.id)}
                            className="text-[#C1664A] hover:bg-rose-50 p-1 rounded-md cursor-pointer"
                            title="Deletar cupom"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Simulated Clients Database Table */}
                <div className="lg:col-span-8 bg-[#FAF9F5] border border-[#EDECDF] p-5 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-[#EDECDF] pb-2">
                    <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-indigo-700" />
                      Visão de Clientes Ativos (Banco de Dados Simulado)
                    </h4>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      Coleção: /users
                    </span>
                  </div>

                  <div className="bg-[#FAF9F5] p-2.5 rounded-lg border border-[#EDECDF]/55 flex items-start gap-1.5 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span className="text-[10px] text-[#8C8A7B] leading-relaxed">
                      SaaS reativo ativo. Utilize os botões de simulação abaixo para acionar os webhooks automáticos de pagamento de faturamento para cada usuário e verificar a mudança de status e liberação na tela.
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[#EDECDF] bg-white">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EBE9E0] bg-[#F2EFE8]/30">
                          <th className="py-2.5 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider">Cliente</th>
                          <th className="py-2.5 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider">Plano / Valor</th>
                          <th className="py-2.5 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Status Faturamento</th>
                          <th className="py-2.5 px-3 text-[10px] font-black text-[#8C8A7B] uppercase tracking-wider text-center">Ações Simulação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EBE9E0]/50 text-xs font-semibold">
                        {simulatedClients.map((client) => {
                          let badgeColor = '';
                          let badgeText = '';

                          if (client.status === 'active') {
                            badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                            badgeText = 'Mensalidade Paga';
                          } else if (client.status === 'grace_period') {
                            badgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
                            badgeText = `Carência (Dia ${client.daysOverdue}/5)`;
                          } else if (client.status === 'suspended') {
                            badgeColor = 'bg-rose-50 text-rose-800 border-rose-200';
                            badgeText = 'Acesso Suspenso';
                          } else {
                            badgeColor = 'bg-blue-50 text-blue-800 border-blue-200';
                            badgeText = 'Trial (7 dias)';
                          }

                          return (
                            <tr key={client.id} className="hover:bg-stone-50/50">
                              <td className="py-3 px-3">
                                <div className="font-extrabold text-stone-800">{client.name}</div>
                                <div className="text-[9.5px] text-stone-500 font-mono font-normal leading-none mt-0.5">{client.email}</div>
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-bold">{client.planType}</div>
                                <div className="text-[9.5px] text-indigo-700 font-bold leading-none mt-0.5">R$ {client.value.toFixed(2)}</div>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span className={`px-2 py-0.5 text-[8.5px] rounded-md font-extrabold border ${badgeColor}`}>
                                  {badgeText}
                                </span>
                                {client.status !== 'trial' && (
                                  <div className="text-[9px] text-stone-400 mt-1 font-normal">
                                    Vencimento: {client.subscriptionExpiresAt}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-3 text-center">
                                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => handleSimulatePayment(client.id)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] px-2 py-1 rounded shadow-3xs cursor-pointer transition-colors"
                                    title="Simular Webhook Pix Pago"
                                  >
                                    Pix Pago
                                  </button>
                                  {client.status !== 'trial' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleSimulateOverdue(client.id)}
                                        className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[9px] px-2 py-1 rounded shadow-3xs cursor-pointer transition-colors"
                                        title="Simular Vencimento"
                                      >
                                        Vencer
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSimulateSuspension(client.id)}
                                        className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[9px] px-2 py-1 rounded shadow-3xs cursor-pointer transition-colors"
                                        title="Suspender acesso após 5 dias"
                                      >
                                        Bloquear
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Reorganization Prompt */}
          {activePortalTab === 'reorg' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="text-xs text-indigo-900 leading-relaxed">
                  <span className="font-extrabold block text-indigo-950">Prompt de Reorganização de Acesso de Segurança</span>
                  Utilize este prompt para refatorar e separar rigidamente as views acessadas pelo cliente final daqueles módulos exclusivos do Super Admin.
                </div>
                <button
                  type="button"
                  onClick={() => copyPrompt(reorgPromptText)}
                  className={`px-4 py-2.5 rounded-xl font-extrabold text-xs shadow-xs flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                    copiedPrompt 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {copiedPrompt ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Prompt Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar Prompt de Reorganização
                    </>
                  )}
                </button>
              </div>

              <div className="bg-stone-900 text-stone-200 p-5 rounded-2xl font-mono text-xs leading-relaxed max-h-[400px] overflow-y-auto border border-stone-800">
                {reorgPromptText}
              </div>
            </div>
          )}

          {/* Tab 4: Collaboration Proposal */}
          {activePortalTab === 'collaboration_prop' && (
            <div className="space-y-6 animate-fadeIn text-[#3D3D3D]">
              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="text-xs text-emerald-900 leading-relaxed">
                  <span className="font-extrabold block text-emerald-950 text-sm font-serif">Proposta de Colaboração &amp; Convite Seguro</span>
                  Baixe o documento funcional e o prompt estruturado em PDF de alta qualidade técnica e corporativa.
                </div>
                <button
                  type="button"
                  onClick={generateCollaborationProposalPDF}
                  disabled={generatingPdf}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {generatingPdf ? 'Gerando...' : 'Baixar Proposta &amp; Prompt (PDF)'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-3xs space-y-4">
                  <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider border-b border-[#EDECDF] pb-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    1. Segregação Absoluta Multi-Tenant
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    O sistema isola os casais agrupando todas as transações, limites e metas sob um único <code className="bg-stone-100 text-[#C1664A] px-1 py-0.5 rounded font-mono">workspaceId</code>. Usuários comuns não possuem permissões cruzadas de leitura ou gravação fora do seu workspace atribuído.
                  </p>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    O assinante principal tem o papel de <code className="bg-stone-100 text-[#C1664A] px-1 py-0.5 rounded font-mono">owner</code> e pode convidar parceiros utilizando o seu respectivo e-mail de registro de forma simples e intuitiva.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-3xs space-y-4">
                  <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider border-b border-[#EDECDF] pb-2 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500" />
                    2. Jornada de Entrada Fluida (Onboarding)
                  </h4>
                  <ul className="text-xs text-stone-600 space-y-2 list-disc list-inside">
                    <li>O proprietário insere o e-mail do convidado nas configurações.</li>
                    <li>O convidado se cadastra ou faz login com Google/E-mail.</li>
                    <li>O sistema reconhece o convite e oferece a integração em 1 clique.</li>
                    <li>Ao aceitar, o convidado ingressa no workspace reativamente.</li>
                    <li>O assinante principal pode excluir o parceiro e restabelecer o convite a qualquer momento.</li>
                  </ul>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-3xs space-y-4">
                <div className="flex justify-between items-center border-b border-[#EDECDF] pb-2">
                  <h4 className="text-xs font-black text-[#4A4A35] uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-indigo-600" />
                    Regras de Segurança (firestore.rules)
                  </h4>
                  <button
                    type="button"
                    onClick={() => copyPrompt(`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /workspaces/{workspaceId} {
      allow read: if request.auth != null && (resource.data.ownerUid == request.auth.uid || resource.data.partnerUid == request.auth.uid);
      allow create: if request.auth != null;
      allow update: if request.auth != null && resource.data.ownerUid == request.auth.uid;
      allow delete: if false;
    }
    match /transactions/{transactionId} {
      allow read, write: if request.auth != null && (
        get(/databases/\$(database)/documents/workspaces/\$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
        get(/databases/\$(database)/documents/workspaces/\$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
      );
    }
  }`)}
                    className="text-[10px] bg-[#FAF9F5] hover:bg-stone-200 text-[#4A4A35] font-extrabold py-1 px-2.5 rounded border border-[#EDECDF] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    Copiar Regras
                  </button>
                </div>
                <pre className="bg-[#1F2937] text-stone-300 p-4 rounded-xl font-mono text-[10px] leading-relaxed overflow-x-auto border border-stone-800">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /workspaces/{workspaceId} {
      allow read: if request.auth != null && (resource.data.ownerUid == request.auth.uid || resource.data.partnerUid == request.auth.uid);
      allow create: if request.auth != null;
      allow update: if request.auth != null && resource.data.ownerUid == request.auth.uid;
      allow delete: if false;
    }
    match /transactions/{transactionId} {
      allow read, write: if request.auth != null && (
        get(/databases/\$(database)/documents/workspaces/\$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
        get(/databases/\$(database)/documents/workspaces/\$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
      );
    }
  }
}`}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
