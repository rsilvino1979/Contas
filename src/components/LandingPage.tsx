import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Sparkles, Shield, Compass, CalendarDays, RefreshCw, 
  Check, ChevronRight, User, Mail, Lock, LogIn, Award, 
  ArrowRight, Landmark, ArrowUpRight, CheckCircle2, DollarSign,
  Play, Users, Gift, Star, Zap, HelpCircle, CheckCircle, Smartphone,
  X, ShieldCheck
} from 'lucide-react';
import { loginWithGoogleReal, signUpWithEmailAndPasswordReal, loginWithEmailAndPasswordReal, isFirebaseActive } from '../firebase';
import { AppUser } from '../types';

interface LandingPageProps {
  authUser: AppUser | null;
  onLoginSuccess: (user: AppUser) => void;
  onEnterDashboard: () => void;
  isAdmin: boolean;
}

export default function LandingPage({ authUser, onLoginSuccess, onEnterDashboard, isAdmin }: LandingPageProps) {
  // Plan pricing state (loaded from localStorage so admin alterations persist)
  const [monthlyPrice, setMonthlyPrice] = useState<number>(() => {
    const saved = localStorage.getItem('ff_price_monthly');
    return saved ? parseFloat(saved) : 19.90;
  });
  
  const [annualPrice, setAnnualPrice] = useState<number>(() => {
    const saved = localStorage.getItem('ff_price_annual');
    return saved ? parseFloat(saved) : 149.90;
  });

  useEffect(() => {
    const handlePricesUpdate = () => {
      const savedMonthly = localStorage.getItem('ff_price_monthly');
      const savedAnnual = localStorage.getItem('ff_price_annual');
      if (savedMonthly) setMonthlyPrice(parseFloat(savedMonthly));
      if (savedAnnual) setAnnualPrice(parseFloat(savedAnnual));
    };
    window.addEventListener('storage', handlePricesUpdate);
    window.addEventListener('prices-updated', handlePricesUpdate);
    return () => {
      window.removeEventListener('storage', handlePricesUpdate);
      window.removeEventListener('prices-updated', handlePricesUpdate);
    };
  }, []);

  // Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  
  // Checkout/Subscription Journey States
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1); // 1: Select Plan, 2: Auth, 3: Pix Payment
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  
  // Auth Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Marketing Interactive Calculator
  const [calcAnswers, setCalcAnswers] = useState({
    discuss: 2, // 1: Never, 2: Sometimes, 3: Frequently
    goals: 1, // 1: Individual, 2: Some mutual, 3: Fully shared
    tracking: 1, // 1: Notebook/Not tracked, 2: Excel, 3: Fully digital
  });
  const [showCalcResult, setShowCalcResult] = useState(false);

  const calculateCompatibility = () => {
    let score = 30;
    score += calcAnswers.discuss * 15;
    score += calcAnswers.goals * 20;
    score += calcAnswers.tracking * 15;
    return Math.min(score, 100);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setAuthError('');
    try {
      const user = await loginWithGoogleReal();
      onLoginSuccess(user);
      setShowAuthModal(false);
      
      // If in subscription journey, advance to payment
      if (showCheckoutModal && checkoutStep === 2) {
        setCheckoutStep(3);
      } else {
        onEnterDashboard();
      }
    } catch (e: any) {
      console.error(e);
      setAuthError('Falha ao autenticar com Google. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setAuthError('Preencha todos os campos obrigatórios.');
      return;
    }
    setIsLoading(true);
    setAuthError('');
    try {
      if (authMode === 'signup') {
        const user = await signUpWithEmailAndPasswordReal(email, password);
        onLoginSuccess(user);
      } else {
        const user = await loginWithEmailAndPasswordReal(email, password);
        onLoginSuccess(user);
      }
      
      // Advance checkout journey or close
      if (showCheckoutModal && checkoutStep === 2) {
        setCheckoutStep(3);
      } else {
        setShowAuthModal(false);
        onEnterDashboard();
      }
    } catch (e: any) {
      console.error(e);
      if (e.code === 'auth/email-already-in-use') {
        setAuthError('Este e-mail já está cadastrado.');
      } else if (e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
        setAuthError('E-mail ou senha incorretos.');
      } else {
        setAuthError('Ocorreu um erro. Verifique os dados.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const startCheckoutJourney = () => {
    setSelectedPlan('annual');
    setCheckoutStep(1);
    setShowCheckoutModal(true);
  };

  const handlePlanSelection = () => {
    if (authUser) {
      setCheckoutStep(3); // Already logged in, go straight to payment
    } else {
      setCheckoutStep(2); // Needs auth
    }
  };

  const simulatePaymentSuccess = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Save subscription info in localStorage for seamless trial to premium update
      localStorage.setItem(`premium_active_${authUser?.uid || 'temp'}`, 'true');
      localStorage.setItem(`subscription_expires_${authUser?.uid || 'temp'}`, String(Date.now() + (selectedPlan === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000));
      setShowCheckoutModal(false);
      onEnterDashboard();
    }, 1500);
  };

  // Pricing Admin Change inside landing page for development purposes
  const updatePricesDev = (newMonthly: number, newAnnual: number) => {
    localStorage.setItem('ff_price_monthly', String(newMonthly));
    localStorage.setItem('ff_price_annual', String(newAnnual));
    setMonthlyPrice(newMonthly);
    setAnnualPrice(newAnnual);
    // Dispatch event to update other components
    window.dispatchEvent(new Event('prices-updated'));
  };

  return (
    <div className="min-h-screen bg-[#FDFDFB] text-[#3D3D3D] font-sans overflow-x-hidden selection:bg-[#C1664A] selection:text-white">
      {/* Header / Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-[#EDECDF] bg-white/70 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Landmark className="w-6 h-6 text-[#5A5A40]" />
          <span className="font-serif font-black text-lg text-[#4A4A35] tracking-tight">Casal Finanças</span>
        </div>
        
        <div className="flex items-center gap-4">
          {authUser ? (
            <button 
              onClick={onEnterDashboard}
              className="px-5 py-2 bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer uppercase tracking-wider"
            >
              <span>Acessar Painel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button 
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="text-xs font-black text-[#5A5A40] hover:text-[#4A4A33] cursor-pointer transition-colors uppercase tracking-wider"
              >
                Entrar
              </button>
              <button 
                onClick={startCheckoutJourney}
                className="px-4 py-2 bg-[#C1664A] hover:bg-[#A9543A] text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer uppercase tracking-wider"
              >
                Assinar
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F2EFE8] border border-[#D9D7CE] rounded-full text-xs text-[#5A5A40] font-bold">
            <Heart className="w-3.5 h-3.5 text-[#C1664A]" />
            <span>Planejamento Integrado para Casais</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-black text-[#4A4A35] leading-tight tracking-tight">
            Finanças a dois sem brigas e com <span className="text-[#C1664A] italic">completa harmonia</span>.
          </h1>
          
          <p className="text-sm md:text-base text-stone-600 leading-relaxed max-w-xl">
            Unifique contas, planeje objetivos futuros e gerencie os gastos domésticos de maneira segura, automática e em tempo real. O espaço perfeito para construir sonhos juntos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={startCheckoutJourney}
              className="px-8 py-4 bg-[#C1664A] hover:bg-[#A9543A] text-white font-black text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider hover:-translate-y-0.5"
            >
              <span>Começar Assinatura</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            
            {authUser ? (
              <button
                onClick={onEnterDashboard}
                className="px-8 py-4 bg-white hover:bg-stone-50 text-[#5A5A40] border border-[#D9D7CE] font-bold text-sm rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Acessar Meu Painel</span>
                <Compass className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
                className="px-8 py-4 bg-white hover:bg-stone-50 text-[#5A5A40] border border-[#D9D7CE] font-bold text-sm rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Já tenho uma conta</span>
                <LogIn className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="pt-6 flex items-center gap-6 text-xs text-stone-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Dados Segregados</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Pix Sem Taxa</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Até 2 Convites inclusos</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive / Visual */}
        <div className="lg:col-span-5 relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#EBE9E0] to-[#FAF9F5] rounded-[3rem] -rotate-3 scale-105 -z-10 border border-[#D9D7CE]" />
          <div className="bg-white rounded-[2.5rem] border border-[#EBE9E0] p-6 shadow-xl space-y-6 text-left relative overflow-hidden">
            {/* Mock Dashboard Widget */}
            <div className="flex items-center justify-between border-b border-[#EDECDF] pb-4">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#C1664A] fill-[#C1664A]" />
                <span className="font-serif font-black text-sm text-[#4A4A35]">Dashboard Casal</span>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Saldo Positivo</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#FAF9F5] p-3 rounded-2xl border border-[#EDECDF]">
                <span className="text-[10px] text-stone-500 block">Investimentos em Casal</span>
                <span className="text-lg font-bold text-[#4A4A35]">R$ 14.250,00</span>
              </div>
              <div className="bg-[#FAF9F5] p-3 rounded-2xl border border-[#EDECDF]">
                <span className="text-[10px] text-stone-500 block">Orçamento Disponível</span>
                <span className="text-lg font-bold text-indigo-700">R$ 3.840,00</span>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[11px] font-extrabold text-[#5A5A40] block uppercase tracking-wider">Últimos Lançamentos compartilhados</span>
              <div className="flex items-center justify-between text-xs bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-rose-100 text-rose-800 rounded-lg font-bold text-[10px]">Despesa</span>
                  <div>
                    <span className="font-bold text-stone-800 block leading-tight">Supermercado</span>
                    <span className="text-[10px] text-stone-400">Pago por Renato</span>
                  </div>
                </div>
                <span className="font-black text-rose-700">- R$ 320,00</span>
              </div>
              <div className="flex items-center justify-between text-xs bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg font-bold text-[10px]">Receita</span>
                  <div>
                    <span className="font-bold text-stone-800 block leading-tight">Salário Combinado</span>
                    <span className="text-[10px] text-stone-400">Dividido</span>
                  </div>
                </div>
                <span className="font-black text-emerald-700">+ R$ 7.500,00</span>
              </div>
            </div>

            {/* Custom Interactive Compatibility Gauge */}
            <div className="bg-[#F2EFE8]/70 border border-[#D9D7CE] rounded-2xl p-4 text-center">
              <span className="text-xs font-black text-[#5A5A40] uppercase tracking-wider block mb-2">Simulador de Sincronia</span>
              <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#C1664A] h-full" style={{ width: '85%' }} />
              </div>
              <span className="text-[10px] text-stone-500 block mt-1">Seu planejamento financeiro sincronizado instantaneamente!</span>
            </div>
          </div>
        </div>
      </header>

      {/* Bento Grid Features Section */}
      <section className="bg-[#FAF9F5] py-20 border-y border-[#EDECDF]">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-serif font-black text-[#4A4A35]">
              Vantagens que transformam a vida financeira do casal
            </h2>
            <p className="text-sm text-stone-500 leading-relaxed">
              Descubra ferramentas criadas para mitigar o atrito financeiro e promover a transparência e sinergia de maneira automatizada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-[2rem] border border-[#EDECDF] shadow-3xs hover:shadow-xs transition-shadow space-y-4 text-left">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-[#C1664A]">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#4A4A35]">Compartilhamento em Casal</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Adicione seu parceiro no mesmo ambiente. O assinante possui controle total sobre os acessos, podendo convidar e revogar parceiros quando desejar de forma segura.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-[2rem] border border-[#EDECDF] shadow-3xs hover:shadow-xs transition-shadow space-y-4 text-left">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#4A4A35]">Ambiente 100% Segregado</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Dados protegidos de ponta a ponta. Regras de segurança robustas em nível de servidor impedem que outros usuários tenham acesso aos dados confidenciais do seu casal.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-[2rem] border border-[#EDECDF] shadow-3xs hover:shadow-xs transition-shadow space-y-4 text-left">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#4A4A35]">Simulador e Planejador</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Simule planos de longo prazo para a família inteira. Estime o impacto financeiro de financiamentos, viagens ou novos investimentos no orçamento mensal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Match Score Marketing Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-8">
        <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-[#EDECDF] shadow-sm space-y-6">
          <h2 className="text-2xl md:text-3xl font-serif font-black text-[#4A4A35]">
            Qual é a Sintonia Financeira do seu casal?
          </h2>
          <p className="text-xs text-stone-500 max-w-xl mx-auto leading-relaxed">
            Responda 3 perguntas rápidas e receba uma estimativa de alinhamento com dicas de Customer Experience para potencializar seu patrimônio.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-4">
            {/* Question 1 */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-[#4A4A35] uppercase tracking-wider">1. Conversam sobre dinheiro?</span>
              <select 
                value={calcAnswers.discuss}
                onChange={(e) => setCalcAnswers(prev => ({ ...prev, discuss: parseInt(e.target.value) }))}
                className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-[#4A4A35]"
              >
                <option value={1}>Raramente ou apenas em crises</option>
                <option value={2}>Às vezes, quando precisamos planejar</option>
                <option value={3}>Frequentemente, de forma natural</option>
              </select>
            </div>

            {/* Question 2 */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-[#4A4A35] uppercase tracking-wider">2. Definição de objetivos?</span>
              <select 
                value={calcAnswers.goals}
                onChange={(e) => setCalcAnswers(prev => ({ ...prev, goals: parseInt(e.target.value) }))}
                className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-[#4A4A35]"
              >
                <option value={1}>Cada um cuida do seu individualmente</option>
                <option value={2}>Temos alguns objetivos divididos</option>
                <option value={3}>Tudo é planejado e conquistado a dois</option>
              </select>
            </div>

            {/* Question 3 */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-[#4A4A35] uppercase tracking-wider">3. Como registram os gastos?</span>
              <select 
                value={calcAnswers.tracking}
                onChange={(e) => setCalcAnswers(prev => ({ ...prev, tracking: parseInt(e.target.value) }))}
                className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-[#4A4A35]"
              >
                <option value={1}>Não registramos ou usamos papel</option>
                <option value={2}>Usamos planilhas separadas</option>
                <option value={3}>Usamos sistema/app digital moderno</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex flex-col items-center gap-4">
            <button
              onClick={() => setShowCalcResult(true)}
              className="px-6 py-3 bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer uppercase tracking-wider shadow-xs"
            >
              Calcular Sintonia
            </button>

            {showCalcResult && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#F2EFE8] border border-[#D9D7CE] p-6 rounded-2xl w-full space-y-3"
              >
                <div className="flex justify-between items-center max-w-xs mx-auto">
                  <span className="text-xs font-black uppercase text-[#4A4A35]">Score de Alinhamento:</span>
                  <span className="text-2xl font-serif font-black text-[#C1664A]">{calculateCompatibility()}%</span>
                </div>
                <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                  {calculateCompatibility() < 60 
                    ? "Sua sintonia financeira tem potencial de melhora! Brigas por finanças são comuns quando os dados são apartados. Utilizar o Casal Finanças ajudará a centralizar e clarear o futuro de vocês." 
                    : "Ótimo começo! Vocês já possuem bons hábitos de diálogo. Usar nossa plataforma unificada ajudará a acelerar seus objetivos conjuntos em até 40%."}
                </p>
                <button
                  onClick={startCheckoutJourney}
                  className="mt-2 text-xs font-black text-[#C1664A] hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                >
                  <span>Ativar Plano de Aceleração com Casal Finanças</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing / Packages Plans Section */}
      <section className="bg-[#FAF9F5] py-20 border-t border-[#EDECDF]">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-serif font-black text-[#4A4A35]">Escolha o plano ideal para vocês</h2>
            <p className="text-xs text-stone-500 max-w-xl mx-auto">
              Acesso total a todos os recursos de simulador, lista de compras e relatórios unificados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Monthly Plan */}
            <div className="bg-white p-8 rounded-[2rem] border border-[#EDECDF] shadow-3xs flex flex-col justify-between text-left space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black bg-[#F2EFE8] text-[#5A5A40] px-3 py-1 rounded-full uppercase tracking-wider inline-block">Plano Mensal</span>
                <h3 className="text-2xl font-serif font-black text-[#4A4A35]">Flexibilidade Total</h3>
                <p className="text-xs text-stone-400">Pague mês a mês, cancele quando desejar.</p>
              </div>

              <div className="py-4 border-y border-stone-100 flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-stone-500">R$</span>
                <span className="text-4xl font-serif font-black text-[#4A4A35]">{monthlyPrice.toFixed(2).replace('.', ',')}</span>
                <span className="text-xs text-stone-400">/mês</span>
              </div>

              <ul className="space-y-3 text-xs text-stone-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Ambiente Compartilhado Seguro</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Sincronização em Tempo Real</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Cadastrar até 2 convidados</span>
                </li>
              </ul>

              <button
                onClick={() => {
                  setSelectedPlan('monthly');
                  setCheckoutStep(1);
                  setShowCheckoutModal(true);
                }}
                className="w-full py-3 bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-black text-xs rounded-xl shadow-xs cursor-pointer transition-colors text-center uppercase tracking-wider"
              >
                Assinar Mensal
              </button>
            </div>

            {/* Annual Plan */}
            <div className="bg-white p-8 rounded-[2rem] border-2 border-[#C1664A] shadow-xs flex flex-col justify-between text-left space-y-6 relative">
              <div className="absolute top-4 right-4 bg-[#C1664A] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                Melhor Valor (-37%)
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black bg-[#F2EFE8] text-[#C1664A] px-3 py-1 rounded-full uppercase tracking-wider inline-block">Plano Anual</span>
                <h3 className="text-2xl font-serif font-black text-[#4A4A35]">Economia Inteligente</h3>
                <p className="text-xs text-stone-400">Ideal para casais comprometidos com o futuro.</p>
              </div>

              <div className="py-4 border-y border-stone-100 flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-stone-500">R$</span>
                <span className="text-4xl font-serif font-black text-[#C1664A]">{annualPrice.toFixed(2).replace('.', ',')}</span>
                <span className="text-xs text-stone-400">/ano</span>
              </div>

              <ul className="space-y-3 text-xs text-stone-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Todos os recursos do plano mensal</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Acesso prioritário a novas ferramentas</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C1664A] shrink-0" />
                  <span>Suporte VIP em casal</span>
                </li>
              </ul>

              <button
                onClick={() => {
                  setSelectedPlan('annual');
                  setCheckoutStep(1);
                  setShowCheckoutModal(true);
                }}
                className="w-full py-3 bg-[#C1664A] hover:bg-[#A9543A] text-white font-black text-xs rounded-xl shadow-xs cursor-pointer transition-colors text-center uppercase tracking-wider"
              >
                Assinar Anual (Economizar)
              </button>
            </div>
          </div>

          {/* Development environment price updater visible only to admins */}
          {isAdmin && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 max-w-2xl mx-auto space-y-4 text-left">
              <span className="text-xs font-black text-amber-900 uppercase tracking-wider block border-b border-amber-200 pb-1.5">
                Ambiente de Desenvolvimento: Alteração de Preços dos Planos
              </span>
              <p className="text-[11px] text-amber-700">
                Como administrador, você pode alterar os preços abaixo. Esta alteração afetará apenas novas assinaturas e futuras renovações.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-stone-500 block mb-1">Preço Mensal (R$)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={monthlyPrice}
                    onChange={(e) => updatePricesDev(parseFloat(e.target.value) || 19.90, annualPrice)}
                    className="w-full bg-white border border-[#D9D7CE] p-2 rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-500 block mb-1">Preço Anual (R$)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={annualPrice}
                    onChange={(e) => updatePricesDev(monthlyPrice, parseFloat(e.target.value) || 149.90)}
                    className="w-full bg-white border border-[#D9D7CE] p-2 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1F2937] text-stone-400 py-12 text-center border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Landmark className="w-5 h-5 text-white" />
            <span className="font-serif font-black text-white text-base">Casal Finanças</span>
          </div>
          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} Casal Finanças. Desenvolvido para unificar conquistas e planejar juntos.
          </p>
        </div>
      </footer>

      {/* Auth Modal (Login/Signup) */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 bg-[#3D3D3D]/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] border border-[#EDECDF] max-w-md w-full p-6 space-y-6 text-left shadow-2xl relative"
            >
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-stone-400" />
              </button>

              <div className="text-center space-y-2">
                <h3 className="text-xl font-serif font-black text-[#4A4A35]">
                  {authMode === 'login' ? 'Entrar no Casal Finanças' : 'Criar minha conta'}
                </h3>
                <p className="text-xs text-stone-500">
                  {authMode === 'login' ? 'Acesse o seu planejamento compartilhado' : 'Comece a planejar a dois hoje mesmo'}
                </p>
              </div>

              {authError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xl font-bold">
                  {authError}
                </div>
              )}

              {/* Autentication Provider choice buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full bg-[#FAF9F5] hover:bg-[#F2EFE8] text-[#5A5A40] border border-[#D9D7CE] py-3 px-4 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Continuar com Google</span>
                </button>

                <div className="flex items-center my-4">
                  <div className="flex-grow border-t border-stone-200" />
                  <span className="text-[10px] text-stone-400 font-extrabold uppercase px-3">Ou use seu e-mail</span>
                  <div className="flex-grow border-t border-stone-200" />
                </div>

                <form onSubmit={handleEmailAuth} className="space-y-4">
                  {authMode === 'signup' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-stone-500 block">Nome Completo</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome"
                        className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-stone-500 block">E-mail</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parceiro@email.com"
                      className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-stone-500 block">Senha</label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-3 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#5A5A40] hover:bg-[#4A4A33] text-white py-3 rounded-xl font-black text-xs transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    {isLoading ? 'Aguarde...' : authMode === 'login' ? 'Entrar' : 'Registrar'}
                  </button>
                </form>

                <div className="text-center pt-2">
                  <button
                    onClick={() => {
                      setAuthMode(authMode === 'login' ? 'signup' : 'login');
                      setAuthError('');
                    }}
                    className="text-xs text-[#C1664A] hover:underline font-bold cursor-pointer"
                  >
                    {authMode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já possui cadastro? Faça o login'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subscription Checkout Journey Modal */}
      <AnimatePresence>
        {showCheckoutModal && (
          <div className="fixed inset-0 bg-[#3D3D3D]/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] border border-[#EDECDF] max-w-lg w-full p-6 space-y-6 text-left shadow-2xl relative"
            >
              <button 
                onClick={() => setShowCheckoutModal(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-stone-400" />
              </button>

              {/* Progress Step Bar */}
              <div className="flex items-center justify-between border-b border-[#EDECDF] pb-4">
                <div className="flex items-center gap-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${checkoutStep >= 1 ? 'bg-[#C1664A] text-white' : 'bg-stone-100 text-stone-400'}`}>1</div>
                  <span className={`text-[10px] font-black uppercase ${checkoutStep === 1 ? 'text-[#C1664A]' : 'text-stone-400'}`}>Plano</span>
                </div>
                <div className="w-10 border-t border-stone-200" />
                <div className="flex items-center gap-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${checkoutStep >= 2 ? 'bg-[#C1664A] text-white' : 'bg-stone-100 text-stone-400'}`}>2</div>
                  <span className={`text-[10px] font-black uppercase ${checkoutStep === 2 ? 'text-[#C1664A]' : 'text-stone-400'}`}>Acesso</span>
                </div>
                <div className="w-10 border-t border-stone-200" />
                <div className="flex items-center gap-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${checkoutStep >= 3 ? 'bg-[#C1664A] text-white' : 'bg-stone-100 text-stone-400'}`}>3</div>
                  <span className={`text-[10px] font-black uppercase ${checkoutStep === 3 ? 'text-[#C1664A]' : 'text-stone-400'}`}>Pagamento</span>
                </div>
              </div>

              {/* Step 1: Select Plan */}
              {checkoutStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center space-y-1">
                    <h3 className="text-lg font-serif font-black text-[#4A4A35]">Selecione o melhor plano para vocês</h3>
                    <p className="text-xs text-stone-500">Unifiquem as finanças e comecem a acelerar o amanhã.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setSelectedPlan('monthly')}
                      className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-36 transition-all ${selectedPlan === 'monthly' ? 'border-[#C1664A] bg-[#FAF9F5] ring-2 ring-[#C1664A]/10' : 'border-stone-200 hover:border-stone-300 bg-white'}`}
                    >
                      <span className="text-[10px] font-black uppercase text-stone-400">Mensal</span>
                      <span className="text-xl font-serif font-black text-[#4A4A35]">R$ {monthlyPrice.toFixed(2).replace('.', ',')}</span>
                      <span className="text-[9px] text-stone-400">Acesso contínuo sem fidelidade</span>
                    </button>

                    <button
                      onClick={() => setSelectedPlan('annual')}
                      className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-36 relative transition-all ${selectedPlan === 'annual' ? 'border-[#C1664A] bg-[#FAF9F5] ring-2 ring-[#C1664A]/10' : 'border-stone-200 hover:border-stone-300 bg-white'}`}
                    >
                      <div className="absolute top-2 right-2 bg-[#C1664A] text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">Salva 37%</div>
                      <span className="text-[10px] font-black uppercase text-stone-400">Anual</span>
                      <span className="text-xl font-serif font-black text-[#C1664A]">R$ {annualPrice.toFixed(2).replace('.', ',')}</span>
                      <span className="text-[9px] text-stone-400">Menos de R$ 12,50 por mês</span>
                    </button>
                  </div>

                  <button
                    onClick={handlePlanSelection}
                    className="w-full py-3 bg-[#C1664A] hover:bg-[#A9543A] text-white font-black text-xs rounded-xl shadow-xs transition-colors text-center uppercase tracking-wider cursor-pointer"
                  >
                    Avançar para Identificação
                  </button>
                </div>
              )}

              {/* Step 2: Auth */}
              {checkoutStep === 2 && (
                <div className="space-y-4">
                  <div className="text-center space-y-1">
                    <h3 className="text-lg font-serif font-black text-[#4A4A35]">Como deseja acessar?</h3>
                    <p className="text-xs text-stone-500">Crie seu login para vincular à sua assinatura segura.</p>
                  </div>

                  {authError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xl font-bold">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <button
                      onClick={handleGoogleLogin}
                      disabled={isLoading}
                      className="w-full bg-[#FAF9F5] hover:bg-[#F2EFE8] text-[#5A5A40] border border-[#D9D7CE] py-3 px-4 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Cadastrar com Google</span>
                    </button>

                    <div className="flex items-center my-4">
                      <div className="flex-grow border-t border-stone-200" />
                      <span className="text-[10px] text-stone-400 font-extrabold uppercase px-3">Ou crie e-mail e senha</span>
                      <div className="flex-grow border-t border-stone-200" />
                    </div>

                    <form onSubmit={handleEmailAuth} className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-stone-500 block">Nome do Casal / Sobrenome</label>
                        <input 
                          type="text" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ex: Família Silvino"
                          className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-2.5 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-stone-500 block">E-mail</label>
                        <input 
                          type="email" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="parceiro@email.com"
                          className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-2.5 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-stone-500 block">Senha de Acesso</label>
                        <input 
                          type="password" 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#FAF9F5] border border-[#EDECDF] p-2.5 rounded-xl text-xs font-bold text-stone-800 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#C1664A] hover:bg-[#A9543A] text-white py-3 rounded-xl font-black text-xs transition-colors uppercase tracking-wider cursor-pointer"
                      >
                        {isLoading ? 'Aguarde...' : 'Criar Acesso &amp; Ir para Pagamento'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Step 3: Payment */}
              {checkoutStep === 3 && (
                <div className="space-y-6 text-center">
                  <div className="space-y-1">
                    <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                    <h3 className="text-lg font-serif font-black text-[#4A4A35]">Efetuar Pagamento de Assinatura</h3>
                    <p className="text-xs text-stone-500">
                      Plano selecionado: <span className="font-extrabold uppercase text-[#C1664A]">{selectedPlan === 'annual' ? 'Anual' : 'Mensal'}</span>
                    </p>
                  </div>

                  <div className="bg-[#FAF9F5] border border-[#EDECDF] p-6 rounded-2xl max-w-sm mx-auto space-y-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-stone-500">Valor do Plano:</span>
                      <span className="font-black text-stone-800">
                        R$ {(selectedPlan === 'annual' ? annualPrice : monthlyPrice).toFixed(2).replace('.', ',')}
                      </span>
                    </div>

                    {/* QR Code Placeholder with Real Copia e Cola Simulation */}
                    <div className="bg-white p-4 rounded-xl border border-stone-100 flex flex-col items-center space-y-3">
                      <div className="w-36 h-36 bg-stone-100 rounded-lg flex items-center justify-center border border-stone-200 relative overflow-hidden">
                        {/* Real QR Code Matrix Graphic using absolute spans to simulate perfect visuals */}
                        <div className="grid grid-cols-4 gap-2.5 p-4 opacity-75">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div key={i} className={`w-4 h-4 ${i % 3 === 0 || i % 5 === 1 ? 'bg-stone-900' : 'bg-transparent'}`} />
                          ))}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-white/10" />
                      </div>
                      <span className="text-[10px] text-stone-400 font-mono select-all">00020126360014br.gov.bcb.pix0114casalfinancas99</span>
                    </div>

                    <p className="text-[10px] text-stone-400">
                      Escaneie o QR Code acima no aplicativo de seu banco ou use a função Copia e Cola para pagar via Pix de forma instantânea.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={simulatePaymentSuccess}
                      disabled={isLoading}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition-colors uppercase tracking-wider cursor-pointer"
                    >
                      {isLoading ? 'Verificando...' : 'Confirmar e Liberar Acesso (Pix)'}
                    </button>
                    
                    <button
                      onClick={() => setCheckoutStep(1)}
                      className="text-xs text-[#5A5A40] hover:underline font-bold block mx-auto cursor-pointer"
                    >
                      Alterar Plano de Assinatura
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
