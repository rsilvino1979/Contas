import { Category, Transaction, FinancialGoal, ModuleSettings } from './types';

export const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export const WEEKDAY_MAP: Record<string, number> = {
  'Domingo': 0,
  'Segunda': 1,
  'Terça': 2,
  'Quarta': 3,
  'Quinta': 4,
  'Sexta': 5,
  'Sábado': 6,
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "1",
    name: "Habitação",
    type: "despesa",
    limit: 3000,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    subcategories: [
      { id: "sub-1-1", name: "Aluguel & Condomínio" },
      { id: "sub-1-2", name: "Energia Elétrica" },
      { id: "sub-1-3", name: "Água & Gás" },
      { id: "sub-1-4", name: "Internet & TV" }
    ]
  },
  {
    id: "2",
    name: "Alimentação",
    type: "despesa",
    limit: 1500,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    subcategories: [
      { id: "sub-2-1", name: "Supermercado" },
      { id: "sub-2-2", name: "Mercado" },
      { id: "sub-2-3", name: "Açougue" },
      { id: "sub-2-4", name: "Hortifrutti" },
      { id: "sub-2-5", name: "Restaurante & Delivery" },
      { id: "sub-2-6", name: "Padaria & Lanches" }
    ]
  },
  {
    id: "3",
    name: "Transporte",
    type: "despesa",
    limit: 1000,
    color: "text-amber-600 bg-amber-50 border-amber-200",
    subcategories: [
      { id: "sub-3-1", name: "Financiamento Carro" },
      { id: "sub-3-2", name: "Combustível" },
      { id: "sub-3-3", name: "Manutenção & IPVA" },
      { id: "sub-3-4", name: "Uber & Táxi" }
    ]
  },
  {
    id: "4",
    name: "Saúde",
    type: "despesa",
    limit: 800,
    color: "text-rose-600 bg-rose-50 border-rose-200",
    subcategories: [
      { id: "sub-4-1", name: "Plano de Saúde" },
      { id: "sub-4-2", name: "Academia & Treinos" },
      { id: "sub-4-3", name: "Farmácia & Medicamentos" }
    ]
  },
  {
    id: "5",
    name: "Lazer & Cultura",
    type: "despesa",
    limit: 1200,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    subcategories: [
      { id: "sub-5-1", name: "Assinaturas & Streamings" },
      { id: "sub-5-2", name: "Viagens" },
      { id: "sub-5-3", name: "Shows & Cinema" }
    ]
  },
  {
    id: "6",
    name: "Educação",
    type: "despesa",
    limit: 1500,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    subcategories: [
      { id: "sub-6-1", name: "Mensalidade MBA" },
      { id: "sub-6-2", name: "Cursos Livres & Livros" }
    ]
  },
  {
    id: "7",
    name: "Rendimentos",
    type: "receita",
    limit: 0,
    color: "text-teal-600 bg-teal-50 border-teal-200",
    subcategories: [
      { id: "sub-7-1", name: "Salários" },
      { id: "sub-7-2", name: "FIIs & Dividendos" },
      { id: "sub-7-3", name: "Rendimentos Extras" }
    ]
  },
  {
    id: "8",
    name: "Outros",
    type: "despesa",
    limit: 600,
    color: "text-slate-600 bg-slate-50 border-slate-200",
    subcategories: [
      { id: "sub-8-1", name: "Despesas Diversas" }
    ]
  }
];

// Helper to generate a realistic initial set of transactions across 12 months
export function generateInitialTransactions(): Transaction[] {
  return [];
}

export const INITIAL_GOALS: FinancialGoal[] = [
  { id: "g1", title: "Reserva de Emergência Familiar", target: 45000, current: 32000, category: "Segurança", deadline: "Dezembro 2026" },
  { id: "g2", title: "Viagem de Aniversário (Paris)", target: 20000, current: 8500, category: "Lazer", deadline: "Outubro 2026" },
  { id: "g3", title: "Troca do Veículo Sedan", target: 60000, current: 25000, category: "Patrimônio", deadline: "Julho 2027" }
];

export const DEFAULT_MODULE_SETTINGS: ModuleSettings = {
  // Menus Principais
  menuPlanner: true,
  menuDashboard: true,
  menuBudgets: true,
  menuShopping: true,
  menuSimulator: true,

  // Recursos em Contas & Lançamentos
  plannerDetailedTable: true,
  plannerCalendar: true,
  plannerExecutiveSummary: true,
  plannerExcelBackup: true,
  plannerCloneTools: true,

  // Recursos em Visão Geral & Métricas
  dashboardSummaryCards: true,
  dashboardCategoryCharts: true,
  dashboardTrendChart: true,
  dashboardSpousesProportion: true,
  dashboardPendingAlerts: true,

  // Recursos em Limites & Metas
  budgetsCategoryLimits: true,
  budgetsGoals: true,
};

