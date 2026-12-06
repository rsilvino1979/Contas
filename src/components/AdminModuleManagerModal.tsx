import React, { useState } from 'react';
import { ModuleSettings } from '../types';
import { DEFAULT_MODULE_SETTINGS } from '../mockData';
import { 
  Sliders, 
  X, 
  Check, 
  RotateCcw, 
  Sparkles, 
  Receipt, 
  LayoutDashboard, 
  Target, 
  ShoppingCart, 
  TrendingUp, 
  ShieldCheck,
  Calendar,
  FileSpreadsheet,
  Layers,
  PieChart,
  BarChart3,
  Users,
  AlertCircle
} from 'lucide-react';

interface AdminModuleManagerModalProps {
  settings: ModuleSettings;
  onUpdateSettings: (newSettings: ModuleSettings) => void;
  isAdmin: boolean;
}

export default function AdminModuleManagerModal({
  settings,
  onUpdateSettings,
  isAdmin,
}: AdminModuleManagerModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'all' | 'planner' | 'dashboard' | 'budgets' | 'shopping' | 'simulator'>('all');

  // If not admin, do not render the floating toggle
  if (!isAdmin) return null;

  const handleToggle = (key: keyof ModuleSettings) => {
    const updated = {
      ...settings,
      [key]: !settings[key]
    };
    onUpdateSettings(updated);
  };

  const handleEnableAll = () => {
    const allEnabled: ModuleSettings = { ...DEFAULT_MODULE_SETTINGS };
    Object.keys(allEnabled).forEach(k => {
      (allEnabled as any)[k] = true;
    });
    onUpdateSettings(allEnabled);
  };

  const handleResetDefaults = () => {
    onUpdateSettings({ ...DEFAULT_MODULE_SETTINGS });
  };

  const activeCount = Object.values(settings).filter(Boolean).length;
  const totalCount = Object.keys(settings).length;

  return (
    <>
      {/* Botão Discreto Flutuante no Rodapé */}
      <div className="fixed bottom-5 right-5 z-40 animate-fadeIn">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#5A5A40]/90 hover:bg-[#4A4A33] text-white font-bold text-xs shadow-xl backdrop-blur-md border border-white/20 transition-all hover:scale-105 cursor-pointer"
          title="Abrir Painel de Gestão e Visibilidade de Módulos (Exclusivo Administrador)"
        >
          <Sliders className="w-4 h-4 text-emerald-300 transition-transform group-hover:rotate-45" />
          <span className="hidden sm:inline">Módulos & Relatórios</span>
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-400/30">
            {activeCount}/{totalCount}
          </span>
        </button>
      </div>

      {/* Modal / Gaveta de Gestão */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#FAF9F5] rounded-[2rem] max-w-3xl w-full border border-[#D9D7CE] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scaleIn">
            
            {/* Header */}
            <div className="bg-[#EBE9E0] p-5 border-b border-[#D9D7CE] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#5A5A40] text-white rounded-xl shadow-xs">
                  <Sliders className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-serif font-bold text-[#4A4A35]">
                      Gestão de Módulos & Visibilidade
                    </h3>
                    <span className="text-[10px] bg-[#5A5A40]/15 text-[#5A5A40] font-black px-2 py-0.5 rounded-full uppercase border border-[#5A5A40]/20 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-700" />
                      Admin
                    </span>
                  </div>
                  <p className="text-xs text-[#7A786B] mt-0.5">
                    Habilite ou oculte menus, relatórios e ferramentas em tempo real para todo o casal.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#7A786B] hover:text-slate-900 p-2 rounded-xl hover:bg-[#D9D7CE]/50 transition-colors cursor-pointer"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions & Filters Bar */}
            <div className="bg-white px-5 py-3 border-b border-[#EBE9E0] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSection('all')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all text-[11px] ${
                    activeSection === 'all' 
                      ? 'bg-[#5A5A40] text-white' 
                      : 'text-[#7A786B] hover:bg-[#F2EFE8]'
                  }`}
                >
                  Todos ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('planner')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all text-[11px] ${
                    activeSection === 'planner' 
                      ? 'bg-[#5A5A40] text-white' 
                      : 'text-[#7A786B] hover:bg-[#F2EFE8]'
                  }`}
                >
                  Lançamentos
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('dashboard')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all text-[11px] ${
                    activeSection === 'dashboard' 
                      ? 'bg-[#5A5A40] text-white' 
                      : 'text-[#7A786B] hover:bg-[#F2EFE8]'
                  }`}
                >
                  Visão Geral
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('budgets')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all text-[11px] ${
                    activeSection === 'budgets' 
                      ? 'bg-[#5A5A40] text-white' 
                      : 'text-[#7A786B] hover:bg-[#F2EFE8]'
                  }`}
                >
                  Limites & Metas
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnableAll}
                  className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  Ativar Todos
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="px-2.5 py-1 text-[11px] font-bold text-[#7A786B] hover:text-[#5A5A40] bg-[#F2EFE8] hover:bg-[#EBE9E0] rounded-lg border border-[#D9D7CE] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Padrões
                </button>
              </div>
            </div>

            {/* Scrollable List of Modules */}
            <div className="p-5 space-y-5 overflow-y-auto flex-1">

              {/* 1. Menu Contas & Lançamentos */}
              {(activeSection === 'all' || activeSection === 'planner') && (
                <div className="bg-white p-4.5 rounded-2xl border border-[#EBE9E0] shadow-3xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F2EFE8] pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-[#4A4A35] tracking-wider">
                          1. Contas & Lançamentos
                        </h4>
                        <p className="text-[11px] text-[#8C8A7B]">Operação diária de receitas, contas a pagar e agenda de vencimentos.</p>
                      </div>
                    </div>

                    {/* Master Switch for Menu */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#8C8A7B] uppercase">Menu Lateral</span>
                      <button
                        type="button"
                        onClick={() => handleToggle('menuPlanner')}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          settings.menuPlanner ? 'bg-[#5A5A40]' : 'bg-[#D9D7CE]'
                        }`}
                      >
                        <span
                          className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                            settings.menuPlanner ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Sub-features of Planner */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    <ToggleCard
                      title="Tabela Detalhada de Lançamentos"
                      description="Planilha com filtros, pesquisa e totalizadores"
                      icon={<FileSpreadsheet className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.plannerDetailedTable}
                      onToggle={() => handleToggle('plannerDetailedTable')}
                    />
                    <ToggleCard
                      title="Calendário Integrado de Vencimentos"
                      description="Visualizador de datas e dias de vencimento"
                      icon={<Calendar className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.plannerCalendar}
                      onToggle={() => handleToggle('plannerCalendar')}
                    />
                    <ToggleCard
                      title="Painel Executivo de Receitas & Despesas"
                      description="Quadro consolidado por categoria e responsável"
                      icon={<Layers className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.plannerExecutiveSummary}
                      onToggle={() => handleToggle('plannerExecutiveSummary')}
                    />
                    <ToggleCard
                      title="Botão de Backup Completo Excel (.xlsx)"
                      description="Exportação nativa de toda a base em planilha"
                      icon={<FileSpreadsheet className="w-4 h-4 text-emerald-700" />}
                      enabled={settings.plannerExcelBackup}
                      onToggle={() => handleToggle('plannerExcelBackup')}
                    />
                  </div>
                </div>
              )}

              {/* 2. Menu Visão Geral & Métricas */}
              {(activeSection === 'all' || activeSection === 'dashboard') && (
                <div className="bg-white p-4.5 rounded-2xl border border-[#EBE9E0] shadow-3xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F2EFE8] pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl">
                        <LayoutDashboard className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-[#4A4A35] tracking-wider">
                          2. Visão Geral & Métricas
                        </h4>
                        <p className="text-[11px] text-[#8C8A7B]">Indicadores estratégicos, gráficos e saúde orçamentária do casal.</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#8C8A7B] uppercase">Menu Lateral</span>
                      <button
                        type="button"
                        onClick={() => handleToggle('menuDashboard')}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          settings.menuDashboard ? 'bg-[#5A5A40]' : 'bg-[#D9D7CE]'
                        }`}
                      >
                        <span
                          className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                            settings.menuDashboard ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    <ToggleCard
                      title="Cartões de Indicadores (Previsto vs. Realizado)"
                      description="KPIs de entradas, saídas e taxa de poupança"
                      icon={<BarChart3 className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.dashboardSummaryCards}
                      onToggle={() => handleToggle('dashboardSummaryCards')}
                    />
                    <ToggleCard
                      title="Gráficos por Categoria e Subcategoria"
                      description="Composição visual de despesas do casal"
                      icon={<PieChart className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.dashboardCategoryCharts}
                      onToggle={() => handleToggle('dashboardCategoryCharts')}
                    />
                    <ToggleCard
                      title="Gráfico de Tendência Histórica"
                      description="Evolução de despesas ao longo dos 12 meses"
                      icon={<TrendingUp className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.dashboardTrendChart}
                      onToggle={() => handleToggle('dashboardTrendChart')}
                    />
                    <ToggleCard
                      title="Divisão Proporcional do Casal"
                      description="Análise justa por capacidade de ganhos de cada um"
                      icon={<Users className="w-4 h-4 text-[#C1664A]" />}
                      enabled={settings.dashboardSpousesProportion}
                      onToggle={() => handleToggle('dashboardSpousesProportion')}
                    />
                    <ToggleCard
                      title="Contas a Pagar & Alertas de Vencimento"
                      description="Painel com contagem regressiva de vencimentos"
                      icon={<AlertCircle className="w-4 h-4 text-amber-600" />}
                      enabled={settings.dashboardPendingAlerts}
                      onToggle={() => handleToggle('dashboardPendingAlerts')}
                    />
                  </div>
                </div>
              )}

              {/* 3. Menu Limites & Metas */}
              {(activeSection === 'all' || activeSection === 'budgets') && (
                <div className="bg-white p-4.5 rounded-2xl border border-[#EBE9E0] shadow-3xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F2EFE8] pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl">
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-[#4A4A35] tracking-wider">
                          3. Limites & Metas
                        </h4>
                        <p className="text-[11px] text-[#8C8A7B]">Tetos orçamentários por categoria e objetivos de patrimônio familiar.</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#8C8A7B] uppercase">Menu Lateral</span>
                      <button
                        type="button"
                        onClick={() => handleToggle('menuBudgets')}
                        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                          settings.menuBudgets ? 'bg-[#5A5A40]' : 'bg-[#D9D7CE]'
                        }`}
                      >
                        <span
                          className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                            settings.menuBudgets ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    <ToggleCard
                      title="Tetos Orçamentários por Categoria"
                      description="Controle de gastos com barras de progresso"
                      icon={<BarChart3 className="w-4 h-4 text-[#5A5A40]" />}
                      enabled={settings.budgetsCategoryLimits}
                      onToggle={() => handleToggle('budgetsCategoryLimits')}
                    />
                    <ToggleCard
                      title="Metas & Sonhos Familiares"
                      description="Reserva de emergência, viagens e aquisições"
                      icon={<Target className="w-4 h-4 text-emerald-700" />}
                      enabled={settings.budgetsGoals}
                      onToggle={() => handleToggle('budgetsGoals')}
                    />
                  </div>
                </div>
              )}

              {/* 4. Menu Lista de Compras */}
              {(activeSection === 'all' || activeSection === 'shopping') && (
                <div className="bg-white p-4.5 rounded-2xl border border-[#EBE9E0] shadow-3xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-[#4A4A35] tracking-wider">
                        4. Lista de Compras
                      </h4>
                      <p className="text-[11px] text-[#8C8A7B]">Módulo de supermercado, feira e histórico de carrinhos finalizados.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#8C8A7B] uppercase">Menu Lateral</span>
                    <button
                      type="button"
                      onClick={() => handleToggle('menuShopping')}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        settings.menuShopping ? 'bg-[#5A5A40]' : 'bg-[#D9D7CE]'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                          settings.menuShopping ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}

              {/* 5. Menu Simulador Família */}
              {(activeSection === 'all' || activeSection === 'simulator') && (
                <div className="bg-white p-4.5 rounded-2xl border border-[#EBE9E0] shadow-3xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-[#4A4A35] tracking-wider">
                        5. Simulador Família
                      </h4>
                      <p className="text-[11px] text-[#8C8A7B]">Simulações de cenários e impactos de corte ou investimento no orçamento.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#8C8A7B] uppercase">Menu Lateral</span>
                    <button
                      type="button"
                      onClick={() => handleToggle('menuSimulator')}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        settings.menuSimulator ? 'bg-[#5A5A40]' : 'bg-[#D9D7CE]'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                          settings.menuSimulator ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="bg-[#EBE9E0] px-5 py-3.5 border-t border-[#D9D7CE] flex items-center justify-between text-xs text-[#7A786B]">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Alterações salvas automaticamente no banco de dados
              </span>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-1.5 bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Concluir
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}

function ToggleCard({
  title,
  description,
  icon,
  enabled,
  onToggle
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div 
      onClick={onToggle}
      className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
        enabled 
          ? 'bg-[#F9F8F4] border-[#D9D7CE] hover:border-[#5A5A40]' 
          : 'bg-slate-50/50 border-slate-200/60 opacity-60 hover:opacity-80'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-1.5 bg-white rounded-lg border border-[#EBE9E0] shrink-0 shadow-3xs">
          {icon}
        </div>
        <div className="min-w-0">
          <span className={`text-xs font-bold block truncate ${enabled ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
            {title}
          </span>
          <span className="text-[10px] text-[#8C8A7B] block truncate">{description}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`w-9 h-5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
          enabled ? 'bg-emerald-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
            enabled ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
