import React, { useState } from 'react';
import { Sparkles, Palette, CheckCircle, MessageSquare, Compass, Eye, ShieldAlert, Check } from 'lucide-react';

const cyberZenImg = '/src/assets/images/nordic_coastal_theme_1779887835795.png';
const swissEditorialImg = '/src/assets/images/neo_bento_theme_1779887856460.png';
const emeraldBionicsImg = '/src/assets/images/porcelain_theme_1779887875464.png';

interface ThemeProposal {
  id: string;
  name: string;
  badge: string;
  image: string;
  primaryColor: string;
  accentColors: string[];
  vibe: string;
  typography: string;
  description: string;
  infographics: {
    title: string;
    description: string;
    benefit: string;
  }[];
  isApprovedByDefault?: boolean;
}

export default function ThemeProposals() {
  const [selectedProposal, setSelectedProposal] = useState<string>('nordic-sand');
  const [approvedTheme, setApprovedTheme] = useState<string | null>(() => {
    return localStorage.getItem('ff_approved_theme');
  });
  const [adjustmentsText, setAdjustmentsText] = useState<string>('');
  const [showFeedbackSuccess, setShowFeedbackSuccess] = useState<boolean>(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const proposals: ThemeProposal[] = [
    {
      id: 'nordic-sand',
      name: 'Nordic Sand & Sage',
      badge: 'Light Mode Orgânico & Conforto Calmo',
      image: cyberZenImg,
      primaryColor: '#FAF7F0 (Areia de Praia Escandinava)',
      accentColors: ['#6B7F70 (Sage Suave)', '#526D77 (Azul Atlântico)', '#E8E3D5 (Pedra Natural)'],
      vibe: 'Refrescante, reconfortante e despoluído visualmente. Transmite paz psicológica e reduz a ansiedade financeira familiar.',
      typography: 'Inter + Outfit (Sans modernas e fluidas)',
      description: 'Uma direção estética de extrema organização minimalista inspirada no design de interiores nórdico. Usa contrastes intencionais e sutis, cartões limpos com bordas finas claras, e excelente aproveitamento de espaços vazios ("negative space") para que a tomada de decisões em casal ocorra com foco absoluto absoluto.',
      infographics: [
        {
          title: 'As Ondas do Fluxo Conjunto',
          description: 'Substitui gráficos de linhas por uma ondulação contínua e suave inspirada em curvas de maré. O preenchimento translúcido sobreposto mostra onde o fluxo de ambos se encontra de forma coordenada e fluida.',
          benefit: 'Facilidade orgânica em entender o fôlego financeiro do mês sem focar em barras pontiagudas agressivas.'
        },
        {
          title: 'A Régua Estelar de Limites (Gauges Líquidos)',
          description: 'Medidores em formato de réguas horizontais arredondadas com microfuros. À medida que os gastos ocorrem, a cor se expande de forma circular contínua e desacelera seu preenchimento ao atingir a zona segura.',
          benefit: 'Visão instantânea de priorização sem números excessivos poluindo o painel principal.'
        },
        {
          title: 'Mapeador Concentrado de Conquistas',
          description: 'Círculos concêntricos e concêntricos de cooperação: as metas compartilhadas ficam localizadas no centro e as individuais giram na periferia se aproximando gradualmente à medida que são poupadas.',
          benefit: 'Incentivo lúdico e elegante para colaboração direta nos objetivos de vida comuns.'
        }
      ]
    },
    {
      id: 'neo-bento',
      name: 'Structured Neo-Bento Pastel',
      badge: 'Organização Simétrica Premium & UX Clean',
      image: swissEditorialImg,
      primaryColor: '#FCFCFB (Pristine Tech Gelo)',
      accentColors: ['#E0E7FF (Lilás Lavanda)', '#CCFBF1 (Menta Suave)', '#FEF08A (Trigo Macio)'],
      vibe: 'Extremamente organizado, ágil, focado em alta usabilidade e tags coloridas de rápida identificação.',
      typography: 'Space Grotesk + JetBrains Mono (Tech Clean)',
      description: 'Estruturação baseada nos novos grids simétricos "Bento Box" popularizados pelas maiores empresas de design do mundo (Apple, Stripe). Cada métrica possui seu bloco específico com contraste de profundidade, deixando o visual simétrico perfeito e organizado.',
      infographics: [
        {
          title: 'Visor de Balanço Dinâmico (Sway Balance Slider)',
          description: 'Um slider interativo horizontal que vibra ligeiramente se o balanço estiver desigual para um dos cônjuges. Ele usa cores pastéis neutras para mostrar o ponto central perfeito de harmonia financeira.',
          benefit: 'Substituição elegante de tabelas de divisão de contas por um indicador emocional lúdico.'
        },
        {
          title: 'Matriz Compacta de Deságue Financeiro',
          description: 'Células geométricas de tamanhos variáveis ("Treemap" estilizado estilo Bauhaus) que representam a distribuição exata de despesas onde cores calmas mostram as prioridades do mês.',
          benefit: 'Compreensão imediata de qual área está consumindo mais recursos no orçamento.'
        },
        {
          title: 'Vaporizador Visual de Dívidas / Metas',
          description: 'Barras verticais que mudam suavemente a opacidade simétrica para dar a sensação de que os débitos estão "esvanecendo" ou desaparecendo à medida que são amortizados.',
          benefit: 'Satisfação visual refinada que incentiva comportamentos financeiros positivos.'
        }
      ]
    },
    {
      id: 'porcelain-linen',
      name: 'Porcelain Linen & Warm Ochre',
      badge: 'Estilo de Alta Costura & Coleção Minimalista',
      image: emeraldBionicsImg,
      primaryColor: '#FAF8F5 (Linho Texturizado & Porcelana)',
      accentColors: ['#E6C280 (Ouro Sunset)', '#4A5C50 (Sombra Florestal)', '#D9D5CB (Cinza Papiro)'],
      vibe: 'Luxuoso, calmo, imponente e limpo como um livro de design físico de alta costura.',
      typography: 'Playfair Display + Inter (Contraste Serif / Sans)',
      description: 'Inspirado em interfaces de hotéis boutique e alta papelaria de luxo. Utiliza fontes com serifas elegantes para cabeçalhos e números, combinando com linhas finíssimas de divisão perfeitas e tons terrosos quentes ultra sofisticados.',
      infographics: [
        {
          title: 'O Pêndulo Harmônico de Caixa',
          description: 'Um infográfico flutuante em vetor suave que expressa as saídas do orçamento como um pêndulo equilibrado pela base das receitas fixas.',
          benefit: 'Traz peso físico realista aos conceitos de receitas vs despesas.'
        },
        {
          title: 'Linha Temporal Discreta "Fio de Ouro"',
          description: 'Uma linha delicada e fina que cruza a tela onde as contas ganham sementes circulares flutuantes douradas indicando o progresso da liberação do fluxo financeiro mês a mês.',
          benefit: 'Torna o acompanhamento de contas agradável e imensamente imersivo.'
        },
        {
          title: 'Mapa Semântico de Atribuições',
          description: 'Nuvens circulares delicadas com transparências sobrepostas. Cada círculo representa uma responsabilidade conjunta que se funde visualmente no centro.',
          benefit: 'Incentiva o diálogo aberto entre parceiros através de harmonia lúdica.'
        }
      ]
    }
  ];

  const activeProposal = proposals.find(p => p.id === selectedProposal) || proposals[0];

  const handleApprove = (proposalId: string) => {
    localStorage.setItem('ff_approved_theme', proposalId);
    setApprovedTheme(proposalId);
    setShowFeedbackSuccess(true);
    window.dispatchEvent(new Event('theme-changed'));
    setTimeout(() => setShowFeedbackSuccess(false), 5000);
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustmentsText.trim()) return;
    
    // Save adjustment suggestions inside localstorage for future actions
    const currentAdjustments = JSON.parse(localStorage.getItem('ff_theme_adjustments') || '[]');
    currentAdjustments.push({
      themeId: selectedProposal,
      feedback: adjustmentsText,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('ff_theme_adjustments', JSON.stringify(currentAdjustments));
    
    setAdjustmentsText('');
    setShowFeedbackSuccess(true);
    setTimeout(() => setShowFeedbackSuccess(false), 5000);
  };

  return (
    <div id="proposals-wrapper" className="space-y-8 animate-fadeIn">
      
      {/* Upper header */}
      <div className="bg-white border border-[#D9D7CE] rounded-3xl p-6 md:p-8 shadow-3xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] text-[9px] font-black uppercase tracking-wider">Design Lab</span>
            <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Propostas de Temas & Infográficos Modernos
          </h1>
          <p className="text-xs text-[#8C8A7B] leading-relaxed">
            Selecione uma das 3 propostas concebidas especialmente para o <strong className="font-bold text-slate-800">Personal Control Finance</strong>. 
            Elas combinam paletas de cores refinadas, mudanças estruturais exclusivas e infográficos interativos modernos em substituição aos gráficos tradicionais.
          </p>
        </div>
        
        <div className="bg-[#F2EFE8] border border-[#D9D7CE]/60 p-4 rounded-2xl flex items-center gap-3 w-full md:w-auto self-stretch md:self-auto">
          <Palette className="w-5 h-5 text-[#5A5A40] shrink-0" />
          <div className="text-[11px] leading-tight">
            <span className="block font-black text-slate-800">Status Atual:</span>
            {approvedTheme ? (
              <span className="text-emerald-700 font-extrabold flex items-center gap-1 mt-0.5">
                <CheckCircle className="w-3" /> Tema Aprovado ({proposals.find(p => p.id === approvedTheme)?.name})
              </span>
            ) : (
              <span className="text-amber-700 font-bold mt-0.5 block">Aguardando Escolha</span>
            )}
          </div>
        </div>
      </div>

      {showFeedbackSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl animate-fadeIn flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <strong className="font-extrabold block">Ação Registrada com Sucesso!</strong>
            Sua preferência foi salva no navegador. Agora, escreva uma mensagem no chat do Assistente para que ele consolide e implemente fisicamente todo o código-fonte de estilo do tema selecionado no seu projeto.
          </div>
        </div>
      )}

      {/* Grid of options selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {proposals.map((p) => {
          const isSelected = p.id === selectedProposal;
          const isApproved = p.id === approvedTheme;
          return (
            <div 
              key={p.id}
              onClick={() => setSelectedProposal(p.id)}
              className={`border-2 rounded-2xl p-5 cursor-pointer transition-all duration-300 relative flex flex-col justify-between ${
                isSelected 
                  ? 'border-[#5A5A40] bg-white shadow-md scale-[1.01]' 
                  : 'border-[#EBE9E0] bg-white/70 hover:border-[#D9D7CE] hover:bg-white'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isSelected ? 'bg-[#5A5A40] text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {p.badge}
                  </span>
                  {isApproved && (
                    <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Check className="w-3" /> Aprovado
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-black text-sm text-slate-900 leading-tight">{p.name}</h3>
                  <span className="text-[9px] text-[#8C8A7B] font-mono block mt-0.5">Letra: {p.typography}</span>
                </div>

                <div className="relative rounded-xl overflow-hidden border border-[#EBE9E0] h-32 bg-slate-100 group shadow-3xs">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomImage(p.image);
                      }}
                      className="bg-white text-[9px] font-black text-slate-900 py-1.5 px-3 rounded-lg flex items-center gap-1 shadow-md hover:scale-105 transition-transform"
                    >
                      <Eye className="w-3 h-3" /> Ver Mockup Alta Definição
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#7A786B] leading-relaxed line-clamp-3">
                  {p.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F2EFE8] mt-4 flex items-center justify-between gap-3">
                <span className="text-[10px] font-black text-[#5A5A40]">
                  {isSelected ? '✓ Selecionado para Ver' : 'Clique para analisar'}
                </span>
                
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleApprove(p.id);
                  }}
                  className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                    isApproved 
                      ? 'bg-emerald-600 text-white border border-emerald-600 cursor-default' 
                      : 'bg-[#5A5A40] text-white hover:bg-[#4E4E37] border border-transparent hover:scale-105'
                  }`}
                >
                  {isApproved ? '✓ Escolhido' : 'ESCOLHER'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Focus Detail Panel */}
      <div className="bg-white border border-[#D9D7CE] rounded-3xl p-6 md:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Detailed Image / Colors */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-[#8C8A7B] tracking-wider block">Mockup de Layout Sugerido</span>
              <div 
                onClick={() => setZoomImage(activeProposal.image)}
                className="relative rounded-2xl overflow-hidden border border-[#D9D7CE] cursor-zoom-in group shadow-xs bg-slate-50"
              >
                <img 
                  src={activeProposal.image} 
                  alt={activeProposal.name} 
                  className="w-full object-cover hover:scale-102 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-3 right-3 bg-black/70 text-white p-1.5 rounded-lg">
                  <Compass className="w-4 h-4" />
                </div>
              </div>
              <p className="text-[9px] text-[#8C8A7B] text-center italic font-mono mt-1">
                Clique na imagem para expandir em tela cheia
              </p>
            </div>

            <div className="bg-[#F9F8F4] border border-[#EBE9E0] rounded-2xl p-5 space-y-4">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-[#5A5A40] border-b border-[#EBE9E0] pb-2">
                Especificação da Paleta & Vibe
              </h4>

              <div className="space-y-3.5 text-xs text-slate-700">
                <div>
                  <strong className="block text-[#8C8A7B] text-[10px] uppercase font-bold">Fundo Base Dominante:</strong>
                  <span className="font-mono font-bold text-slate-900 mt-0.5 block">{activeProposal.primaryColor}</span>
                </div>

                <div>
                  <strong className="block text-[#8C8A7B] text-[10px] uppercase font-bold">Acentos Visuais Propostos:</strong>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {activeProposal.accentColors.map((color, i) => (
                      <span key={i} className="bg-white border border-[#D9D7CE]/70 rounded-lg px-2 py-1 font-mono text-[10px] text-slate-800 font-bold shadow-3xs">
                        {color}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <strong className="block text-[#8C8A7B] text-[10px] uppercase font-bold">Estilo de Tipografia:</strong>
                  <span className="font-semibold text-slate-900 block mt-0.5">{activeProposal.typography}</span>
                </div>

                <div>
                  <strong className="block text-[#8C8A7B] text-[10px] uppercase font-bold">Diretriz Emocional do Clima:</strong>
                  <p className="text-[11px] text-[#7A786B] leading-relaxed mt-1">{activeProposal.vibe}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Infographics and approvals */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase text-amber-700 tracking-wider">Infográficos Revolucionários</span>
                <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight leading-tight">
                  Como os novos infográficos dinâmicos vão redefinir a visualização financeira
                </h2>
                <p className="text-xs text-[#8C8A7B]">
                  Substitutos concebidos para transformar números frios em representações emocionais e intuitivas de cooperação no casamento.
                </p>
              </div>

              <div className="space-y-4">
                {activeProposal.infographics.map((info, idx) => (
                  <div key={idx} className="bg-white border border-[#EBE9E0] hover:border-[#D9D7CE] rounded-2xl p-4.5 space-y-2.5 shadow-3xs hover:shadow-2xs transition-all duration-300">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center text-[11px] font-black shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-slate-900 leading-tight">
                          {info.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {info.description}
                        </p>
                      </div>
                    </div>
                    <div className="pl-8 text-[10px] font-bold text-[#5A5A40] bg-[#F9F8F4] p-2 rounded-xl flex items-center gap-1.5 leading-normal">
                      <span className="shrink-0 uppercase font-black text-[#8C8A7B] text-[8px] tracking-wide">Vantagem Prática:</span>
                      <span>{info.benefit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#F2EFE8]/40 border border-[#D9D7CE]/50 p-6 rounded-2xl space-y-4 mt-6">
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#5A5A40]" />
                Registrar Sugestões ou Aprovar Proposta
              </h4>
              
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button 
                  onClick={() => handleApprove(activeProposal.id)}
                  className={`w-full sm:w-auto py-2.5 px-6 font-black uppercase tracking-wider text-xs rounded-xl transition-all cursor-pointer shadow-3xs shrink-0 flex items-center justify-center gap-2 ${
                    approvedTheme === activeProposal.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#5A5A40] text-white hover:bg-[#4E4E37]'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  {approvedTheme === activeProposal.id ? 'TEMA ESCOLHIDO' : 'APROVAR ESTE TEMA'}
                </button>
                <p className="text-[11px] text-[#7A786B] leading-snug">
                  Ao aprovar, você sinaliza ao Agente que esta é a estética desejada para a remodelagem completa do software.
                </p>
              </div>

              <form onSubmit={handleSendFeedback} className="border-t border-[#D9D7CE]/40 pt-4 space-y-3">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Deseja sugerir ajustes finos neste tema ou solicitar mistura de ideias?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={adjustmentsText}
                    onChange={(e) => setAdjustmentsText(e.target.value)}
                    placeholder="Ex: Gostei do cyberpunk, mas gostaria de usar areia em vez de preto matte..."
                    className="flex-1 bg-white border border-[#D9D7CE] rounded-xl py-2 px-3 text-xs placeholder-[#8C8A7B] focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none font-semibold"
                  />
                  <button 
                    type="submit"
                    className="bg-white hover:bg-[#F9F8F4] border border-[#D9D7CE] hover:border-[#5A5A40] text-slate-800 text-xs px-4 py-2 font-black rounded-xl cursor-pointer transition-colors shrink-0"
                  >
                    Enviar Ajuste
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>
      </div>

      {/* Lightbox pop-up image detail zoom */}
      {zoomImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 cursor-zoom-out animate-fadeIn backdrop-blur-xs"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh]">
            <img 
              src={zoomImage} 
              alt="Zoomed Mockup" 
              className="rounded-3xl border-4 border-[#EBE9E0] max-w-full max-h-[85vh] object-contain shadow-2xl animate-scaleUp"
              referrerPolicy="no-referrer"
            />
            <button 
              onClick={() => setZoomImage(null)}
              className="absolute -top-12 right-0 bg-white text-slate-900 font-black text-xs py-1.5 px-4 rounded-xl cursor-pointer shadow-lg hover:scale-105 transition-transform"
            >
              FECHAR PROPOSTA (X)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
