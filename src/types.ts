export type TransactionType = 'receita' | 'despesa';
export type AssigneeType = string;
export type TransactionStatus = 'Planejado' | 'Realizado';
export type RecurringUpdateScope = 'single' | 'future' | 'all';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  role?: 'admin' | 'editor' | 'leitor';
  status?: 'trial' | 'active' | 'suspended' | 'canceled';
  trialEndsAt?: string | null;
  subscriptionExpiresAt?: string | null;
  gatewayCustomerId?: string;
  lastPaymentDate?: string | null;
}

export interface ManualUserAccount {
  id: string;
  login: string;
  password?: string;
  role: 'admin' | 'editor' | 'leitor';
  name: string;
}

export interface SubCategory {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  category: string;
  subCategory?: string; // Optional subcategory name
  amount: number;
  dueDate: string; // "01" to "31"
  assignee: AssigneeType;
  status: TransactionStatus;
  month: string; // "Janeiro", "Fevereiro", etc.
  recurring: boolean;
  recurrenceType?: 'semanal' | 'mensal' | 'anual';
  year?: number;
  installmentsCount?: number;
  installmentNumber?: number;
  mealBenefitType?: 'Débito' | 'VR' | 'VA' | 'Nenhum';
  weeklyDay?: 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';
  recurrenceStartDate?: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  limit: number; // monthly limit for "despesa"
  color: string; // tailwind bg color class
  subcategories?: SubCategory[]; // Optional array of subcategories
}

export interface FinancialGoal {
  id: string;
  title: string;
  target: number;
  current: number;
  category: string;
  deadline: string;
}

export interface SimulatorState {
  lazerPercent: number; // adjustment percentage (-100 to +100)
  alimentacaoPercent: number;
  moradiaPercent: number;
  receitaExtra: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  checked: boolean; // For checkout / completed items
  selected?: boolean; // For multi-select checkbox at the start of the row
  notAvailable?: boolean; // When the item was not found/available in the market
}

export interface ShoppingListHistory {
  id: string;
  name: string;
  location: string;
  createdAt: string;
  completedAt: string;
  items: ShoppingItem[];
  totalAmount: number;
  totalItems: number;
  buyerName?: string;
}

export interface ModuleSettings {
  // Menus Principais
  menuPlanner: boolean; // 1. Contas & Lançamentos
  menuDashboard: boolean; // 2. Visão Geral & Métricas
  menuBudgets: boolean; // 3. Limites & Metas
  menuShopping: boolean; // 4. Lista de Compras
  menuSimulator: boolean; // 5. Simulador Família

  // Recursos em Contas & Lançamentos
  plannerDetailedTable: boolean;
  plannerCalendar: boolean;
  plannerExecutiveSummary: boolean;
  plannerExcelBackup: boolean;
  plannerCloneTools: boolean;

  // Recursos em Visão Geral & Métricas
  dashboardSummaryCards: boolean;
  dashboardCategoryCharts: boolean;
  dashboardTrendChart: boolean;
  dashboardSpousesProportion: boolean;
  dashboardPendingAlerts: boolean;

  // Recursos em Limites & Metas
  budgetsCategoryLimits: boolean;
  budgetsGoals: boolean;
}
