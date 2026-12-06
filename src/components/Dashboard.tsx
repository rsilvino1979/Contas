import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend as RechartsLegend, 
  BarChart as RechartsBarChart, 
  Bar, 
  LineChart, 
  Line 
} from 'recharts';
import { Transaction, Category, FinancialGoal, ModuleSettings } from '../types';
import { MONTHS, DEFAULT_MODULE_SETTINGS } from '../mockData';
import { formatMoney } from '../utils';
import DashboardInfographics from './DashboardInfographics';
import HistoricalTrendChart from './HistoricalTrendChart';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw, 
  CalendarDays, 
  DollarSign, 
  Target, 
  PieChart, 
  AlertCircle, 
  Sparkles, 
  Percent, 
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  Scale,
  ArrowRightLeft,
  Coins,
  Info,
  Layers,
  Shuffle,
  BarChart2,
  Filter,
  Calendar,
  Clock
} from 'lucide-react';

interface DashboardProps {
  selectedMonth: string;
  transactions: Transaction[];
  categories: Category[];
  goals: FinancialGoal[];
  onToggleStatus: (id: string) => void;
  onNavigateToTab: (tab: string) => void;
  onSetMonth: (month: string) => void;
  assignees?: string[];
  selectedYear?: number;
  theme?: string;
  moduleSettings?: ModuleSettings;
}

export default function Dashboard({
  selectedMonth,
  transactions,
  categories,
  goals,
  onToggleStatus,
  onNavigateToTab,
  onSetMonth,
  assignees = [],
  selectedYear = 2026,
  theme = 'default',
  moduleSettings = DEFAULT_MODULE_SETTINGS,
}: DashboardProps) {

  // States for Contas & Alertas pending filter
  const [pendingFilter, setPendingFilter] = useState<string>('30'); // defaults to 30 days
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return d.toISOString().split('T')[0];
  });

  // States for dynamic category-subcategory stacked chart
  const [stackedChartMode, setStackedChartMode] = useState<'realized' | 'planned'>('realized');
  const [stackedChartBillStatus, setStackedChartBillStatus] = useState<'todas' | 'pagas' | 'nao_pagas'>('todas');
  const [selectedChartCategory, setSelectedChartCategory] = useState<string | null>(null);
  
  // Navigation for Advanced Charts menu
  const [activeChartMenu, setActiveChartMenu] = useState<'representatividade' | 'historico_dinamico' | 'hierarquia'>('representatividade');

  // States for historical dynamic trend chart
  const [trendStartMonth, setTrendStartMonth] = useState<string>('Janeiro');
  const [trendEndMonth, setTrendEndMonth] = useState<string>('Dezembro');
  const [trendSelectedCategories, setTrendSelectedCategories] = useState<string[]>([]);
  const [trendSelectedSubcategories, setTrendSelectedSubcategories] = useState<string[]>([]);

  // Fallback for activeChartMenu if current selection is disabled by moduleSettings
  React.useEffect(() => {
    if (activeChartMenu === 'historico_dinamico' && !moduleSettings.dashboardTrendChart) {
      if (moduleSettings.dashboardCategoryCharts) setActiveChartMenu('representatividade');
    } else if ((activeChartMenu === 'representatividade' || activeChartMenu === 'hierarquia') && !moduleSettings.dashboardCategoryCharts) {
      if (moduleSettings.dashboardTrendChart) setActiveChartMenu('historico_dinamico');
    }
  }, [moduleSettings.dashboardCategoryCharts, moduleSettings.dashboardTrendChart, activeChartMenu]);

  // 12. Dados de Média Mensal Histórica por Categoria e Subcategoria
  const monthlyAverages = useMemo(() => {
    const expenseMonths = Array.from(new Set(transactions.filter(t => t.type === 'despesa').map(t => t.month)));
    const numMonths = Math.max(1, expenseMonths.length);

    const categoryTotals: Record<string, number> = {};
    const subcategoryTotals: Record<string, Record<string, number>> = {};

    transactions.filter(t => t.type === 'despesa').forEach(t => {
      const cat = t.category;
      const sub = t.subCategory || 'Sem subcategoria';

      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
      
      if (!subcategoryTotals[cat]) {
        subcategoryTotals[cat] = {};
      }
      subcategoryTotals[cat][sub] = (subcategoryTotals[cat][sub] || 0) + t.amount;
    });

    const categoryAverages: Record<string, number> = {};
    const subcategoryAverages: Record<string, Record<string, number>> = {};

    Object.entries(categoryTotals).forEach(([cat, total]) => {
      categoryAverages[cat] = total / numMonths;
    });

    Object.entries(subcategoryTotals).forEach(([cat, subs]) => {
      subcategoryAverages[cat] = {};
      Object.entries(subs).forEach(([sub, total]) => {
        subcategoryAverages[cat][sub] = total / numMonths;
      });
    });

    return {
      numMonths,
      categoryAverages,
      subcategoryAverages
    };
  }, [transactions]);

  // Ordered months list for trend chart based on starting and ending selections
  const trendOrderedMonths = useMemo(() => {
    const startIdx = MONTHS.indexOf(trendStartMonth);
    const endIdx = MONTHS.indexOf(trendEndMonth);
    if (startIdx === -1 || endIdx === -1) return MONTHS;
    if (startIdx <= endIdx) {
      return MONTHS.slice(startIdx, endIdx + 1);
    } else {
      // Handle inverse range gracefully
      return MONTHS.slice(endIdx, startIdx + 1);
    }
  }, [trendStartMonth, trendEndMonth]);

  // Available subcategories for trend filtering based on selected categories
  const trendAvailableSubcategories = useMemo(() => {
    let activeCats = categories.filter(c => c.type === 'despesa');
    if (trendSelectedCategories.length > 0) {
      activeCats = activeCats.filter(c => trendSelectedCategories.includes(c.name));
    }
    const subs: string[] = [];
    activeCats.forEach(c => {
      if (c.subcategories) {
        c.subcategories.forEach(s => {
          if (!subs.includes(s.name)) {
            subs.push(s.name);
          }
        });
      }
    });
    return subs;
  }, [categories, trendSelectedCategories]);

  // Dynamic time series trend data based on chosen periods, categories, and subcategories
  const trendChartData = useMemo(() => {
    return trendOrderedMonths.map(monthName => {
      // Get all expense transactions in this month
      let monthTxs = transactions.filter(t => t.month === monthName && t.type === 'despesa');

      // Filter by categories if selected
      if (trendSelectedCategories.length > 0) {
        monthTxs = monthTxs.filter(t => trendSelectedCategories.includes(t.category));
      }

      // Filter by subcategories if selected
      if (trendSelectedSubcategories.length > 0) {
        monthTxs = monthTxs.filter(t => t.subCategory && trendSelectedSubcategories.includes(t.subCategory));
      }

      const pagas = monthTxs.filter(t => t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
      const naoPagas = monthTxs.filter(t => t.status === 'Planejado').reduce((sum, t) => sum + t.amount, 0);
      const total = pagas + naoPagas;

      return {
        month: monthName,
        'Pagas': pagas,
        'Não Pagas': naoPagas,
        'Total': total,
        'Quantidade': monthTxs.length
      };
    });
  }, [transactions, trendOrderedMonths, trendSelectedCategories, trendSelectedSubcategories]);

  // Current month transactions query
  const currentTxs = useMemo(() => {
    return transactions.filter(t => t.month === selectedMonth);
  }, [transactions, selectedMonth]);

  // Detected family members found or passed. If none, we simulate a Spouse for demonstration of fair proportion
  const familyMembers = useMemo(() => {
    const passed = assignees.filter(item => 
      item !== 'Ambos' && item !== 'ambos' && item !== 'Conjunto' && item !== 'Todos'
    );
    if (passed.length > 0) {
      return passed;
    }
    const found = Array.from(new Set(transactions.map(t => t.assignee).filter(Boolean)));
    const filteredFound = found.filter(item => 
      item !== 'Ambos' && item !== 'ambos' && item !== 'Conjunto' && item !== 'Todos'
    );
    const defName1 = assignees[0] || 'Parceiro 1';
    const defName2 = assignees[1] || 'Parceiro 2';
    return filteredFound.length > 0 ? filteredFound : [defName1, defName2];
  }, [assignees, transactions]);

  // Ensure there is at least a second participant for the proportional share view (View 10)
  const activeMembersForProportion = useMemo(() => {
    if (familyMembers.length >= 2) return familyMembers;
    const list = [...familyMembers];
    const defName1 = assignees[0] || 'Parceiro 1';
    const defName2 = assignees[1] || 'Parceiro 2';
    if (!list.includes(defName1)) list.push(defName1);
    if (list.length < 2) list.push(defName2);
    return list;
  }, [familyMembers, assignees]);

  // 1. Calculations for CURRENT balance and general statistics (View 1)
  const currentStats = useMemo(() => {
    const incomePlanned = currentTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const incomeRealized = currentTxs.filter(t => t.type === 'receita' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);

    const expensePlanned = currentTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
    const expenseRealized = currentTxs.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);

    const netPlanned = incomePlanned - expensePlanned;
    const netRealized = incomeRealized - expenseRealized;

    return {
      incomePlanned,
      incomeRealized,
      expensePlanned,
      expenseRealized,
      netPlanned,
      netRealized
    };
  }, [currentTxs]);

  // Helper to check if a due date is overdue compared to live date (mocked to 2026-05-25 as metadata)
  const isOverdue = (t: Transaction): boolean => {
    if (t.status === 'Realizado') return false;
    
    // Constant index maps
    const MONTH_INDEX_MAP: { [key: string]: number } = {
      'Janeiro': 0, 'Fevereiro': 1, 'Março': 2, 'Abril': 3, 'Maio': 4, 'Junho': 5,
      'Julho': 6, 'Agosto': 7, 'Setembro': 8, 'Outubro': 9, 'Novembro': 10, 'Dezembro': 11
    };

    const currentYear = 2026;
    const currentMonthIdx = 4; // Maio (0-indexed)
    const currentDay = 25;

    const tYear = t.year || selectedYear;
    const tMonthIdx = MONTH_INDEX_MAP[t.month];
    if (tMonthIdx === undefined) return false;
    const tDay = parseInt(t.dueDate) || 1;

    if (tYear < currentYear) return true;
    if (tYear > currentYear) return false;

    if (tMonthIdx < currentMonthIdx) return true;
    if (tMonthIdx > currentMonthIdx) return false;

    return tDay < currentDay;
  };

  // 4. Recurrent / Upcoming view + Overdue Items (View 4)
  const upcomingBills = useMemo(() => {
    return currentTxs
      .filter(t => t.type === 'despesa')
      .map(t => {
        const _overdue = isOverdue(t);
        const dayDiff = parseInt(t.dueDate) - 25; // using mock current day as 25
        return {
          ...t,
          overdue: _overdue,
          dayCount: dayDiff,
        };
      })
      .sort((a, b) => {
        // Sort overdue items to the absolute top
        if (a.overdue && !b.overdue) return -1;
        if (!a.overdue && b.overdue) return 1;
        // Then by status (Planned first)
        if (a.status === 'Planejado' && b.status === 'Realizado') return -1;
        if (a.status === 'Realizado' && b.status === 'Planejado') return 1;
        // Then by day count
        return parseInt(a.dueDate) - parseInt(b.dueDate);
      });
  }, [currentTxs, selectedYear]);

  // Dynamic filter for all pending despesa bills in the system, potentially spanning multiple months
  const filteredPendingBills = useMemo(() => {
    const MONTH_INDEX_MAP: { [key: string]: number } = {
      'Janeiro': 0, 'Fevereiro': 1, 'Março': 2, 'Abril': 3, 'Maio': 4, 'Junho': 5,
      'Julho': 6, 'Agosto': 7, 'Setembro': 8, 'Outubro': 9, 'Novembro': 10, 'Dezembro': 11
    };

    const today = new Date(2026, 4, 25); // system mock current date May 25, 2026
    
    // Bring only pending despesa transactions (status === 'Planejado')
    const pendingDespesas = transactions.filter(t => t.type === 'despesa' && t.status === 'Planejado');

    return pendingDespesas
      .map(t => {
        const year = t.year || selectedYear || 2026;
        const monthIdx = MONTH_INDEX_MAP[t.month] ?? 4;
        const day = parseInt(t.dueDate) || 1;
        const txDate = new Date(year, monthIdx, day);
        
        // Difference in days from today
        const diffTime = txDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const overdue = txDate < today;

        return {
          ...t,
          dateObj: txDate,
          daysRemaining: diffDays,
          overdue,
        };
      })
      .filter(t => {
        if (pendingFilter === 'all') {
          return true;
        }
        if (pendingFilter === '7') {
          return t.daysRemaining >= -365 && t.daysRemaining <= 7;
        }
        if (pendingFilter === '15') {
          return t.daysRemaining >= -365 && t.daysRemaining <= 15;
        }
        if (pendingFilter === '30') {
          return t.daysRemaining >= -365 && t.daysRemaining <= 30;
        }
        if (pendingFilter === '45') {
          return t.daysRemaining >= -365 && t.daysRemaining <= 45;
        }
        if (pendingFilter === '60') {
          return t.daysRemaining >= -365 && t.daysRemaining <= 60;
        }
        if (pendingFilter === 'custom') {
          const start = new Date(customStartDate + 'T00:00:00');
          const end = new Date(customEndDate + 'T00:00:00');
          return t.dateObj >= start && t.dateObj <= end;
        }
        return true;
      })
      .sort((a, b) => {
        // Overdue first
        if (a.overdue && !b.overdue) return -1;
        if (!a.overdue && b.overdue) return 1;
        // Then chronological date
        return a.dateObj.getTime() - b.dateObj.getTime();
      });
  }, [transactions, pendingFilter, customStartDate, customEndDate, selectedYear]);

  // 2. Fluxo de Caixa Projetado (View 2) based on recurring transactions
  const projectedCashFlow = useMemo(() => {
    // Generate projection for next 6 months starting from current month
    const startIdx = MONTHS.indexOf(selectedMonth);
    const safeStart = startIdx === -1 ? 4 : startIdx; // Default to Maio
    const projMonths = [];
    
    // Base monthly recurring list
    const recurringTxs = transactions.filter(t => t.recurring);
    const baseRecurringIncome = recurringTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const baseRecurringExpense = recurringTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);

    for (let i = 0; i < 6; i++) {
      const idx = (safeStart + i) % 12;
      const mName = MONTHS[idx];
      
      // Get actual/planned transactions for that month if they already exist
      const existingInMonth = transactions.filter(t => t.month === mName);
      let income = existingInMonth.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
      let expense = existingInMonth.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);

      // If month has no records, fallback to base recurring items
      if (existingInMonth.length === 0) {
        income = baseRecurringIncome || 6000; // generous baseline fallback for projection visual
        expense = baseRecurringExpense || 4200;
      }

      projMonths.push({
        month: mName,
        income,
        expense,
        net: income - expense,
      });
    }

    return projMonths;
  }, [transactions, selectedMonth]);

  // 9. Tendência Histórica (View 9) - 12 Months comparison of income vs expense
  const historicalTrend = useMemo(() => {
    return MONTHS.map(m => {
      const mTx = transactions.filter(t => t.month === m);
      const income = mTx.filter(t => t.type === 'receita' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
      const expense = mTx.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
      const plannedInc = mTx.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
      const plannedExp = mTx.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);

      return {
        month: m,
        income: income || plannedInc * 0.7, // show realized, fallback to approximate simulation of historical realizations if early
        expense: expense || plannedExp * 0.8,
        net: (income || plannedInc * 0.7) - (expense || plannedExp * 0.8)
      };
    });
  }, [transactions]);

  // 3. Planejado vs Realizado comparativo por categoria (View 3)
  const categoryBudgets = useMemo(() => {
    // Map existing despesa categories
    return categories
      .filter(c => c.type === 'despesa')
      .map(c => {
        const catTxs = currentTxs.filter(t => t.type === 'despesa' && t.category === c.name);
        const planned = catTxs.reduce((sum, t) => sum + t.amount, 0);
        const realized = catTxs.filter(t => t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
        return {
          name: c.name,
          limit: c.limit,
          planned,
          realized,
          color: c.color,
          exceeded: realized > (c.limit || planned)
        };
      });
  }, [categories, currentTxs]);

  // 5. Distribuição por categoria (View 5) Proportion chart data
  const categoryDistribution = useMemo(() => {
    const totalSpent = currentTxs.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
    const distribution = categoryBudgets.map(cat => {
      const percentage = totalSpent > 0 ? (cat.realized / totalSpent) * 100 : 0;
      return {
        ...cat,
        percentage
      };
    }).sort((a, b) => b.realized - a.realized);

    return {
      totalSpent,
      distribution
    };
  }, [categoryBudgets, currentTxs]);

  // 6. Visão por responsável individual vs conjuntos (View 6)
  const responsibilityAnalysis = useMemo(() => {
    const results: Record<string, { incomeAll: number; expensesNominal: number; expensesWithShare: number }> = {};
    
    // Initialize
    activeMembersForProportion.forEach(item => {
      results[item] = { incomeAll: 0, expensesNominal: 0, expensesWithShare: 0 };
    });

    // Subtotal nominal incomes and expenses
    currentTxs.forEach(t => {
      const val = t.amount;
      const key = t.assignee;
      
      if (key !== 'Ambos' && key !== 'ambos' && results[key]) {
        if (t.type === 'receita') {
          results[key].incomeAll += val;
        } else {
          results[key].expensesNominal += val;
        }
      }
    });

    // Provide default incomes if none recorded for partners to demonstrate the comparison gracefully
    activeMembersForProportion.forEach((item, index) => {
      if (results[item].incomeAll === 0) {
        // dynamic standard simulation fallback
        results[item].incomeAll = index === 0 ? 5500 : 3500;
      }
    });

    const totalIncomeGroup = activeMembersForProportion.reduce((sum, name) => sum + results[name].incomeAll, 0);
    const totalJointExpenses = currentTxs
      .filter(t => t.type === 'despesa' && (t.assignee === 'Ambos' || t.assignee === 'ambos' || t.assignee === 'Conjunto'))
      .reduce((sum, t) => sum + t.amount, 0);

    // Distribute shared "Ambos" expenses proportionally by default
    activeMembersForProportion.forEach(name => {
      const memberIncome = results[name].incomeAll;
      const shareRatio = totalIncomeGroup > 0 ? (memberIncome / totalIncomeGroup) : (1 / activeMembersForProportion.length);
      results[name].expensesWithShare = results[name].expensesNominal + (totalJointExpenses * shareRatio);
    });

    return {
      members: results,
      totalJointExpenses,
      totalIncomeGroup
    };
  }, [currentTxs, activeMembersForProportion]);

  // 10. Distribuição Proporcional (View 10 - Totalmente Relacional e Informacional)
  const fairProportionAnalysis = useMemo(() => {
    const memberA = activeMembersForProportion[0] || assignees[0] || 'Parceiro 1';
    const memberB = activeMembersForProportion[1] || assignees[1] || 'Parceiro 2';

    const incA = responsibilityAnalysis.members[memberA]?.incomeAll || 0;
    const incB = responsibilityAnalysis.members[memberB]?.incomeAll || 0;
    const totalInc = incA + incB;

    // Ideal split based on actual registered incomes (capacidade por quanto ganha)
    const ratioA_Ideal = totalInc > 0 ? (incA / totalInc) * 100 : 50;
    const ratioB_Ideal = totalInc > 0 ? (incB / totalInc) * 100 : 50;

    const jointExpense = responsibilityAnalysis.totalJointExpenses || 0;

    const totalDespesaA = currentTxs.filter(t => t.type === 'despesa' && t.assignee === memberA).reduce((sum, t) => sum + t.amount, 0);
    const totalDespesaB = currentTxs.filter(t => t.type === 'despesa' && t.assignee === memberB).reduce((sum, t) => sum + t.amount, 0);

    // Despesas Totais Familiares = Individuais + Conjuntas
    const totalExpensesFamiliar = totalDespesaA + totalDespesaB + jointExpense;

    // Quanto cada um deveria pagar proporcionalmente às suas rendas (baseado no quanto ganha)
    const fairShareA = totalInc > 0 ? totalExpensesFamiliar * (incA / totalInc) : totalExpensesFamiliar / 2;
    const fairShareB = totalInc > 0 ? totalExpensesFamiliar * (incB / totalInc) : totalExpensesFamiliar / 2;

    // Quanto cada um paga efetivamente.
    // Consideramos os lançamentos diretos sob sua responsabilidade de gastos
    // e dividimos as despesas conjuntas ("Ambos") inicialmente a 50% de bolso.
    const actualPaidA = totalDespesaA + (jointExpense / 2);
    const actualPaidB = totalDespesaB + (jointExpense / 2);

    // Diferença entre o real pago e o de direito proporcional
    const diffA = actualPaidA - fairShareA;
    const diffB = actualPaidB - fairShareB;

    // Se estiver em equilíbrio com limite de tolerância de R$ 10,00
    const isUnderBalanced = Math.abs(diffA) < 10;

    const receiver = diffA > 0 ? memberA : memberB;
    const payer = diffA > 0 ? memberB : memberA;
    const transferAmount = Math.abs(diffA);

    return {
      memberA,
      memberB,
      incA,
      incB,
      totalInc,
      ratioA_Ideal,
      ratioB_Ideal,
      jointExpense,
      totalDespesaA,
      totalDespesaB,
      totalExpensesFamiliar,
      fairShareA,
      fairShareB,
      actualPaidA,
      actualPaidB,
      diffA,
      diffB,
      isUnderBalanced,
      receiver,
      payer,
      transferAmount
    };
  }, [responsibilityAnalysis, activeMembersForProportion, currentTxs]);

  // Calculates which recurring/fixed bills could be migrated to balance the scale
  const compensationMigration = useMemo(() => {
    const isAPayingMore = fairProportionAnalysis.diffA > fairProportionAnalysis.diffB;
    const overContributor = isAPayingMore ? fairProportionAnalysis.memberA : fairProportionAnalysis.memberB;
    const underContributor = isAPayingMore ? fairProportionAnalysis.memberB : fairProportionAnalysis.memberA;
    const imbalance = Math.abs(fairProportionAnalysis.diffA);

    const candidates = currentTxs.filter(t => {
      const ass = t.assignee || '';
      return t.type === 'despesa' && ass.toLowerCase() === overContributor.toLowerCase();
    });

    let suggestedBills = candidates.map(t => {
      const currentDiffOver = isAPayingMore ? fairProportionAnalysis.diffA : fairProportionAnalysis.diffB;
      const newDiffOver = currentDiffOver - t.amount;
      const newImbalance = Math.abs(newDiffOver);
      const reduction = imbalance - newImbalance;
      const isCloser = newImbalance < imbalance;

      return {
        id: t.id,
        description: t.description,
        category: t.category,
        amount: t.amount,
        recurring: t.recurring,
        newImbalance,
        reduction,
        isCloser
      };
    }).filter(bill => bill.amount > 0);

    if (suggestedBills.length === 0 && imbalance > 10) {
      const fallbacks = [
        { id: 'f1', description: 'Assinatura Netflix/Spotify', category: 'Assinaturas', amount: 55.90, recurring: true },
        { id: 'f2', description: 'Internet Banda Larga', category: 'Serviços', amount: 120.00, recurring: true },
        { id: 'f3', description: 'Conta de Luz', category: 'Moradia', amount: 190.00, recurring: true },
        { id: 'f4', description: 'Conta de Água', category: 'Moradia', amount: 85.00, recurring: true },
        { id: 'f5', description: 'Plano de Saúde', category: 'Saúde', amount: 480.00, recurring: true },
      ];
      suggestedBills = fallbacks.map(f => {
        const newImbalance = Math.abs(imbalance - f.amount);
        return {
          id: f.id,
          description: f.description,
          category: f.category,
          amount: f.amount,
          recurring: f.recurring,
          newImbalance,
          reduction: imbalance - newImbalance,
          isCloser: newImbalance < imbalance
        };
      });
    }

    suggestedBills.sort((a, b) => {
      if (a.recurring && !b.recurring) return -1;
      if (!a.recurring && b.recurring) return 1;
      return a.newImbalance - b.newImbalance;
    });

    return {
      imbalance,
      overContributor,
      underContributor,
      suggestedBills: suggestedBills.slice(0, 3)
    };
  }, [fairProportionAnalysis, currentTxs]);

  // 11. Dados do Gráfico Empilhado Dinâmico por Categoria e Representatividade por Subcategoria
  const stackedChartData = useMemo(() => {
    const txsToUse = currentTxs.filter(t => {
      if (t.type !== 'despesa') return false;
      if (stackedChartBillStatus === 'pagas') return t.status === 'Realizado';
      if (stackedChartBillStatus === 'nao_pagas') return t.status === 'Planejado';
      return true; // 'todas'
    });
    const totalDespesas = txsToUse.reduce((sum, t) => sum + t.amount, 0);

    const categoryMap: Record<string, {
      categoryName: string;
      color: string;
      total: number;
      subcategories: Record<string, number>;
    }> = {};

    // Initialize categories with fallback colors
    categories.filter(c => c.type === 'despesa').forEach(c => {
      categoryMap[c.name] = {
        categoryName: c.name,
        color: c.color || '#94A3B8',
        total: 0,
        subcategories: {}
      };
    });

    // Populate from transactions
    txsToUse.forEach(t => {
      const catName = t.category || 'Outros';
      const subName = t.subCategory || 'Sem subcategoria';
      
      if (!categoryMap[catName]) {
        categoryMap[catName] = {
          categoryName: catName,
          color: '#5A5A40',
          total: 0,
          subcategories: {}
        };
      }

      categoryMap[catName].total += t.amount;
      categoryMap[catName].subcategories[subName] = (categoryMap[catName].subcategories[subName] || 0) + t.amount;
    });

    // Convert to list, calculate percentages, and sort
    return Object.values(categoryMap)
      .filter(c => c.total > 0)
      .map(c => {
        const pctOfTotal = totalDespesas > 0 ? (c.total / totalDespesas) * 100 : 0;
        
        // Convert subcategories to list with percentages
        const subList = Object.entries(c.subcategories).map(([subName, subAmount]) => {
          const pctOfCategory = c.total > 0 ? (subAmount / c.total) * 100 : 0;
          const pctOfTotalDespesas = totalDespesas > 0 ? (subAmount / totalDespesas) * 100 : 0;
          return {
            subName,
            amount: subAmount,
            pctOfCategory,
            pctOfTotalDespesas
          };
        }).sort((a, b) => b.amount - a.amount);

        return {
          ...c,
          pctOfTotal,
          subcategoriesList: subList
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [currentTxs, categories, stackedChartBillStatus]);

  // 7. Riscos e Alertas inteligentes (View 7)
  const smartAlerts = useMemo(() => {
    const alerts = [];

    // Alert for overdue bills
    const overdueCount = upcomingBills.filter(b => b.overdue).length;
    if (overdueCount > 0) {
      alerts.push({
        type: 'danger',
        title: 'Contas com Vencimento Ultrapassado',
        text: `Atenção! Existem ${overdueCount} contas com vencimento ultrapassado que ainda não foram marcadas como Realizado.`
      });
    }

    // Over budget categories check
    categoryBudgets.forEach(cat => {
      const budgetLimit = cat.limit || cat.planned;
      if (budgetLimit > 0) {
        const pct = (cat.realized / budgetLimit) * 100;
        if (pct >= 100) {
          alerts.push({
            type: 'danger',
            title: `Orçamento Estourado: ${cat.name}`,
            text: `A categoria "${cat.name}" ultrapassou 100% do limite planejado (Gasto: ${formatMoney(cat.realized)} / Limite: ${formatMoney(budgetLimit)}).`
          });
        } else if (pct >= 85) {
          alerts.push({
            type: 'warning',
            title: `Limite Quase Atingido: ${cat.name}`,
            text: `Gastos em "${cat.name}" atingiram ${Math.round(pct)}% do planejado. Restam apenas ${formatMoney(budgetLimit - cat.realized)}.`
          });
        }
      }
    });

    // Cash flow alerts
    if (currentStats.netPlanned < 0) {
      alerts.push({
        type: 'warning',
        title: 'Sobra Mensal Negativa Prevista',
        text: `As despesas planejadas para ${selectedMonth} superam as receitas mapeadas. Considere enxugar gastos de lazer ou obter renda extra.`
      });
    }

    // Default healthy message if no alerts found
    if (alerts.length === 0) {
      alerts.push({
        type: 'success',
        title: 'Orçamento Sob Controle',
        text: 'Ótimo trabalho! Nenhuma categoria estourada, nenhuma conta vencida, e o fluxo de caixa mensal apresenta saldo positivo.'
      });
    }

    return alerts;
  }, [upcomingBills, categoryBudgets, currentStats, selectedMonth]);

  // State for collapsible subcategory tree nodes
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'Alimentação': true,
    'Habitação': true
  });

  // State to toggle rendering of transaction details tooltip labels on hover
  const [showHoverDetails, setShowHoverDetails] = useState<boolean>(true);

  // State for filtering subcategory tree breakdown by responsible
  const [subcategoryAssigneeFilter, setSubcategoryAssigneeFilter] = useState<string>('Todos');

  // List of unique assignees detected dynamically for filtering
  const subcategoryAssigneesList = useMemo(() => {
    const set = new Set<string>();
    set.add('Todos');
    activeMembersForProportion.forEach(m => set.add(m));
    set.add('Ambos');
    currentTxs.forEach(t => {
      if (t.assignee) {
        const name = t.assignee.trim();
        if (name && name.toLowerCase() !== 'ambos' && name.toLowerCase() !== 'conjunto' && name.toLowerCase() !== 'todos') {
          set.add(name.charAt(0).toUpperCase() + name.slice(1).toLowerCase());
        }
      }
    });
    return Array.from(set);
  }, [activeMembersForProportion, currentTxs]);

  const toggleCategoryTreeNode = (catName: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catName]: !prev[catName]
    }));
  };

  // Calculate hierarchical category-to-subcategory expense tree data
  const categoryTreeData = useMemo(() => {
    return categories
      .filter(c => c.type === 'despesa')
      .map(c => {
        const catTxs = currentTxs.filter(t => {
          const isExpenseCategory = t.type === 'despesa' && t.category === c.name;
          if (!isExpenseCategory) return false;

          if (subcategoryAssigneeFilter !== 'Todos') {
            const filterLower = subcategoryAssigneeFilter.toLowerCase();
            const tAssigneeLower = (t.assignee || '').toLowerCase();
            
            if (filterLower === 'ambos') {
              return tAssigneeLower === 'ambos' || tAssigneeLower === 'conjunto' || tAssigneeLower === 'ambos (conjunto)';
            }
            return tAssigneeLower === filterLower;
          }
          return true;
        });

        const totalSpent = catTxs.reduce((sum, t) => sum + t.amount, 0);

        // Group actual transactions by subcategory name
        const subGroup: Record<string, { spent: number; txCount: number; txs: any[] }> = {};
        catTxs.forEach(t => {
          const subName = t.subCategory || 'Sem subcategoria';
          if (!subGroup[subName]) {
            subGroup[subName] = { spent: 0, txCount: 0, txs: [] };
          }
          subGroup[subName].spent += t.amount;
          subGroup[subName].txCount += 1;
          subGroup[subName].txs.push(t);
        });

        // Configures list of subcategories
        const configuredSubs = (c.subcategories || []).map(s => s.name);
        const allSubNames = Array.from(new Set([...configuredSubs, ...Object.keys(subGroup)]));

        const subs = allSubNames
          .map(subName => {
            const stats = subGroup[subName] || { spent: 0, txCount: 0, txs: [] };
            return {
              name: subName,
              spent: stats.spent,
              count: stats.txCount,
              txs: stats.txs,
              percentage: totalSpent > 0 ? (stats.spent / totalSpent) * 100 : 0
            };
          })
          .filter(sub => sub.spent > 0 || (configuredSubs.includes(sub.name) && totalSpent > 0))
          .sort((a, b) => b.spent - a.spent);

        return {
          id: c.id,
          name: c.name,
          color: c.color,
          totalSpent,
          limit: c.limit,
          percentage: c.limit > 0 ? (totalSpent / c.limit) * 100 : 0,
          subs,
          txs: catTxs
        };
      });
  }, [categories, currentTxs, subcategoryAssigneeFilter]);

  // Sum of current filtered subcategories representation
  const subcategoryFilteredTotal = useMemo(() => {
    return categoryTreeData.reduce((sum, cat) => sum + cat.totalSpent, 0);
  }, [categoryTreeData]);

  // Special tracking of vital/essential subcategories: Açougue, Mercado, Horti-frutti, Farmácia
  const criticalSubcategoriesAnalysis = useMemo(() => {
    const targets = [
      { key: 'Açougue', names: ['açougue', 'acougue', 'carnes', 'carne'], desc: 'Proteínas e açougue do mês' },
      { key: 'Mercado', names: ['mercado', 'supermercado', 'minimercado', 'compras', 'mercearia'], desc: 'Despensas e mantimentos essenciais' },
      { key: 'Horti-frutti', names: ['horti-frutti', 'hortifruti', 'feira', 'sacolão', 'sacolao', 'horti', 'fruti', 'frutas', 'verduras', 'legumes'], desc: 'Hortaliças, frutas e feiras' },
      { key: 'Farmácia', names: ['farmácia', 'farmacia', 'drogaria', 'medicamentos', 'medicamento', 'remédios', 'remedio', 'saúde'], desc: 'Cuidados pessoais e remédios' }
    ];

    const results = targets.map(target => {
      const txs = currentTxs.filter(t => {
        if (t.type !== 'despesa') return false;
        const sub = (t.subCategory || '').toLowerCase();
        const desc = (t.description || '').toLowerCase();
        const cat = (t.category || '').toLowerCase();
        
        // Check subcategory match
        const subMatch = target.names.some(name => sub.includes(name) || name === sub);
        if (subMatch) return true;
        
        // Match descriptions
        const descMatch = target.names.some(name => desc.includes(name));
        if (descMatch) return true;

        if (!t.subCategory && target.key === 'Farmácia' && cat === 'saúde' && desc.includes('farm')) {
          return true;
        }
        if (!t.subCategory && target.key === 'Mercado' && cat === 'alimentação' && desc.includes('mercad')) {
          return true;
        }
        
        return false;
      });

      const spent = txs.reduce((sum, t) => sum + t.amount, 0);
      const count = txs.length;

      // Standard budget limit references of survival consumption
      let limit = 250;
      if (target.key === 'Mercado') limit = 1000;
      else if (target.key === 'Açougue') limit = 400;
      else if (target.key === 'Farmácia') limit = 300;

      return {
        name: target.key,
        txs,
        spent,
        count,
        limit,
        exceeded: spent > limit,
        percentage: limit > 0 ? (spent / limit) * 100 : 0,
        description: target.desc
      };
    });

    const totalSpent = results.reduce((sum, r) => sum + r.spent, 0);
    const totalLimit = results.reduce((sum, r) => sum + r.limit, 0);

    return {
      items: results,
      totalSpent,
      totalLimit,
      isOverLimit: totalSpent > totalLimit
    };
  }, [currentTxs]);

  const [activeTab, setActiveTab2] = useState<'geral' | 'recorrentes' | 'proporcional'>('geral');

  return (
    <div className="space-y-6" id="dashboard-view">
      
      {/* HEADER HIGHLIGHT: Saldo Consolidado Atual (View 1) */}
      <div className="bg-[#5A5A40] text-white rounded-[2rem] p-6 shadow-md border border-[#4A4A33] relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-15 pointer-events-none transform translate-x-12 -translate-y-8">
          <Sparkles className="w-96 h-96 text-white" />
        </div>
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-[#EBE9E0] font-black uppercase text-[10px] px-3 py-1.5 rounded-full tracking-wider border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Consolidado Integrado • {selectedMonth}</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#EBE9E0] tracking-tight">Finanças da Família</h2>
            <p className="text-[#D9D7CE] text-xs max-w-xl leading-relaxed">
              Consolidação transparente de despesas em casal. Monitore despesas em grupo com rateio proporcional justo, previsão de fluxo de caixa anual e alertas de inadimplência.
            </p>
          </div>

          {/* Available balance calculation indicator (Consolidado Atual) */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex flex-col justify-between min-w-[240px] shadow-sm">
            <span className="text-xs text-[#EBE9E0] font-bold block uppercase tracking-wider">Saldo Líquido Disponível</span>
            <span className={`text-4xl font-extrabold font-mono mt-1.5 block ${currentStats.netRealized >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {formatMoney(currentStats.netRealized)}
            </span>
            
            <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px] font-medium text-[#EBE9E0]">
              <div>
                <span>Recebidos:</span>
                <span className="block text-emerald-300 text-xs font-black">{formatMoney(currentStats.incomeRealized)}</span>
              </div>
              <div>
                <span>Pagos/Liquidados:</span>
                <span className="block text-rose-300 text-xs font-black">{formatMoney(currentStats.expenseRealized)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK SUB-TAB NAVIGATION */}
      <div className="flex bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE] max-w-md">
        <button
          onClick={() => setActiveTab2('geral')}
          className={`flex-1 text-xs font-black uppercase py-2.5 rounded-lg transition-all ${activeTab === 'geral' ? 'bg-white text-[#5A5A40] shadow-2xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
        >
          Visão Geral
        </button>
        {moduleSettings.dashboardPendingAlerts && (
          <button
            onClick={() => setActiveTab2('recorrentes')}
            className={`flex-1 text-xs font-black uppercase py-2.5 rounded-lg transition-all ${activeTab === 'recorrentes' ? 'bg-white text-[#5A5A40] shadow-2xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
          >
            Contas & Alertas
          </button>
        )}
        {moduleSettings.dashboardSpousesProportion && (
          <button
            onClick={() => setActiveTab2('proporcional')}
            className={`flex-1 text-xs font-black uppercase py-2.5 rounded-lg transition-all ${activeTab === 'proporcional' ? 'bg-white text-[#5A5A40] shadow-2xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
          >
            Análise divisão
          </button>
        )}
      </div>

      {activeTab === 'geral' && (
        <>
          {/* Dynamic Infographics mapping based on the chosen custom design theme */}
          {theme !== 'default' && (
            <DashboardInfographics 
              theme={theme}
              selectedMonth={selectedMonth}
              transactions={transactions}
              categories={categories}
              goals={goals}
              currentStats={currentStats}
              projectedCashFlow={projectedCashFlow}
              categoryBudgets={categoryBudgets}
              assignees={assignees}
            />
          )}

          {/* MENU INTERATIVO DE SELEÇÃO DE ANÁLISES & GRÁFICOS */}
          {(moduleSettings.dashboardCategoryCharts || moduleSettings.dashboardTrendChart) && (
            <>
              <div className="bg-white p-4 rounded-3xl border border-[#EBE9E0] shadow-xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-black text-[#5A5A40] uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C1664A]" />
                    Menu de Gráficos &amp; Analytics
                  </h3>
                  <p className="text-[11px] text-[#8C8A7B]">Selecione uma visualização avançada para analisar os dados financeiros.</p>
                </div>
                
                <div className="flex bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE] gap-1 shrink-0 overflow-x-auto">
                  {moduleSettings.dashboardCategoryCharts && (
                    <button
                      type="button"
                      onClick={() => setActiveChartMenu('representatividade')}
                      className={`px-3 py-2 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        activeChartMenu === 'representatividade' 
                          ? 'bg-[#C1664A] text-white shadow-2xs' 
                          : 'text-[#8C8A7B] hover:text-[#5A5A40]'
                      }`}
                    >
                      📊 Representatividade
                    </button>
                  )}
                  {moduleSettings.dashboardTrendChart && (
                    <button
                      type="button"
                      onClick={() => setActiveChartMenu('historico_dinamico')}
                      className={`px-3 py-2 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        activeChartMenu === 'historico_dinamico' 
                          ? 'bg-[#C1664A] text-white shadow-2xs' 
                          : 'text-[#8C8A7B] hover:text-[#5A5A40]'
                      }`}
                    >
                      📈 Histórico Temporal Dinâmico
                    </button>
                  )}
                  {moduleSettings.dashboardCategoryCharts && (
                    <button
                      type="button"
                      onClick={() => setActiveChartMenu('hierarquia')}
                      className={`px-3 py-2 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        activeChartMenu === 'hierarquia' 
                          ? 'bg-[#C1664A] text-white shadow-2xs' 
                          : 'text-[#8C8A7B] hover:text-[#5A5A40]'
                      }`}
                    >
                      🌳 Hierarquia de Despesas
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeChartMenu === 'representatividade' && moduleSettings.dashboardCategoryCharts && (
              <motion.div
                key="representatividade"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm mb-6"
                id="stacked-subcategory-analytics"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-[#F5F4EF] pb-4 mb-5 gap-4">
                  <div>
                    <span className="bg-[#C1664A]/10 text-[#C1664A] text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                      Analytics &amp; CX Inteligente
                    </span>
                    <h3 className="text-lg font-serif font-bold text-[#4A4A35] mt-1.5 flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-[#C1664A]/10 text-[#C1664A]">
                        <Layers className="w-4 h-4" />
                      </span>
                      Análise de Representatividade por Subcategoria
                    </h3>
                    <p className="text-xs text-[#8C8A7B] mt-0.5">
                      Gráfico de barras empilhadas e interativas. Explore os gargalos reais da sua saúde financeira.
                    </p>
                  </div>

                  {/* Toggle controls */}
                  <div className="flex bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE] self-start md:self-auto shadow-3xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStackedChartBillStatus('todas');
                        setSelectedChartCategory(null);
                      }}
                      className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${stackedChartBillStatus === 'todas' ? 'bg-white text-[#C1664A] shadow-3xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
                    >
                      Todas as Contas
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStackedChartBillStatus('pagas');
                        setSelectedChartCategory(null);
                      }}
                      className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${stackedChartBillStatus === 'pagas' ? 'bg-white text-[#C1664A] shadow-3xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
                    >
                      Pagas ✅
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStackedChartBillStatus('nao_pagas');
                        setSelectedChartCategory(null);
                      }}
                      className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${stackedChartBillStatus === 'nao_pagas' ? 'bg-white text-[#C1664A] shadow-3xs' : 'text-[#8C8A7B] hover:text-[#5A5A40]'}`}
                    >
                      Não Pagas ⏳
                    </button>
                  </div>
                </div>

                {/* Main grid section */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Stacked Bars List - Spans 7 cols */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[#8C8A7B] pb-1 border-b border-[#FAF9F5]">
                      <span>Categorias (Filtro Ativo)</span>
                      <span>Gasto Total &amp; Média Histórica</span>
                    </div>

                {stackedChartData.length === 0 ? (
                  <div className="py-12 text-center text-[#8C8A7B] text-xs font-semibold italic bg-[#FAF9F5] border border-dashed border-[#D9D7CE] rounded-2xl">
                    Nenhum dado financeiro para exibir este mês de acordo com o filtro selecionado.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stackedChartData.map((cat) => {
                      const isSelected = selectedChartCategory === cat.categoryName;
                      
                      return (
                        <div
                          key={cat.categoryName}
                          onClick={() => setSelectedChartCategory(isSelected ? null : cat.categoryName)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer select-none flex flex-col gap-2 ${
                            isSelected 
                              ? 'bg-[#FAF9F5] border-[#C1664A] shadow-2xs' 
                              : 'bg-white border-[#EBE9E0] hover:border-[#D9D7CE] hover:shadow-3xs'
                          }`}
                        >
                          {/* Row Header */}
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-[#3F423C] flex items-center gap-1.5">
                              <span 
                                className="w-2.5 h-2.5 rounded-full shrink-0" 
                                style={{ backgroundColor: cat.color }}
                              />
                              {cat.categoryName}
                              <span className="text-[10px] text-[#8C8A7B] font-bold">
                                ({cat.pctOfTotal.toFixed(1)}% do total)
                              </span>
                            </span>
                            <div className="text-right flex flex-col items-end">
                              <span className="font-mono font-black text-slate-900">
                                {formatMoney(cat.total)}
                              </span>
                              <span className="text-[9px] text-[#8C8A7B] font-extrabold">
                                Média: {formatMoney(monthlyAverages.categoryAverages[cat.categoryName] || 0)}/mês
                              </span>
                            </div>
                          </div>

                          {/* Stacked Interactive Progress Bar Container */}
                          <div className="relative w-full h-5 bg-slate-100 rounded-lg overflow-hidden flex shadow-3xs">
                            {cat.subcategoriesList.map((sub, sIdx) => {
                              const subColor = cat.color;
                              const segmentOpacity = Math.max(0.2, 1 - (sIdx * 0.15));
                              
                              return (
                                <div
                                  key={sub.subName}
                                  style={{ 
                                    width: `${sub.pctOfCategory}%`,
                                    backgroundColor: subColor,
                                    opacity: segmentOpacity
                                  }}
                                  className="h-full relative group cursor-pointer transition-all hover:scale-y-110 hover:brightness-105 border-r border-white/20 last:border-r-0"
                                  title={`${sub.subName}: ${formatMoney(sub.amount)} (${sub.pctOfCategory.toFixed(1)}% da categoria)`}
                                />
                              );
                            })}
                          </div>

                          {/* Subcategory mini badges row for instant contextual view */}
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {cat.subcategoriesList.slice(0, 4).map((sub, sIdx) => {
                              const subAvg = monthlyAverages.subcategoryAverages[cat.categoryName]?.[sub.subName] || 0;
                              return (
                                <span 
                                  key={sub.subName}
                                  className="text-[9px] font-extrabold px-2 py-0.5 bg-slate-50 border border-slate-150 rounded-md text-slate-600 flex items-center gap-1 hover:border-[#8C8A7B] transition-all animate-fade-in"
                                  title={`${sub.subName}: ${formatMoney(sub.amount)} (${sub.pctOfCategory.toFixed(1)}%) | Média Histórica: ${formatMoney(subAvg)}/mês`}
                                >
                                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: cat.color, opacity: Math.max(0.2, 1 - (sIdx * 0.15)) }} />
                                  {sub.subName}
                                  <span className="font-mono font-bold text-slate-400">
                                    {Math.round(sub.pctOfCategory)}% (Média: {formatMoney(subAvg)})
                                  </span>
                                </span>
                              );
                            })}
                            {cat.subcategoriesList.length > 4 && (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded-md">
                                +{cat.subcategoriesList.length - 4} mais
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dynamic Analytics Details Panel - Spans 5 cols */}
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  {selectedChartCategory ? (() => {
                    const activeCatData = stackedChartData.find(c => c.categoryName === selectedChartCategory);
                    if (!activeCatData) return null;

                    const totalSpent = activeCatData.total;
                    const topSub = activeCatData.subcategoriesList[0];
                    const countSubs = activeCatData.subcategoriesList.length;

                    const hhi = activeCatData.subcategoriesList.reduce((sum, sub) => sum + Math.pow(sub.pctOfCategory, 2), 0);
                    let concentrationLabel = 'Diversificado';
                    let concentrationColor = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                    let concentrationDesc = 'Seus gastos nesta categoria estão distribuídos de forma equilibrada entre múltiplos itens.';

                    if (hhi > 4000) {
                      concentrationLabel = 'Altamente Concentrado';
                      concentrationColor = 'bg-rose-50 text-rose-800 border-rose-100 animate-pulse';
                      concentrationDesc = `Quase todos os gastos estão concentrados em uma única subcategoria (${topSub?.subName || 'N/A'}).`;
                    } else if (hhi > 2200) {
                      concentrationLabel = 'Moderadamente Concentrado';
                      concentrationColor = 'bg-amber-50 text-amber-800 border-amber-100';
                      concentrationDesc = 'Poucas subcategorias detêm a maior fatia dos gastos. Vale a pena monitorar o principal fator.';
                    }

                    let customFinancialTip = 'Mantenha o acompanhamento rigoroso dos lançamentos nesta categoria para evitar desvios no orçamento anual do casal.';
                    
                    if (selectedChartCategory.toLowerCase().includes('alimentação') || selectedChartCategory.toLowerCase().includes('mercado')) {
                      customFinancialTip = 'As compras de mercado, açougue e hortifruti são ideais para otimizar utilizando vales VR/VA. Verifique se o seu parceiro ou você utilizou esses benefícios neste mês para poupar dinheiro líquido da conta-corrente!';
                    } else if (selectedChartCategory.toLowerCase().includes('moradia') || selectedChartCategory.toLowerCase().includes('serviços')) {
                      customFinancialTip = 'Custos fixos de moradia representam excelente oportunidade para rateio proporcional. Revise as faturas no quadro de despesas por payer para certificar-se de que a divisão está equilibrada de acordo com as rendas.';
                    } else if (selectedChartCategory.toLowerCase().includes('lazer') || selectedChartCategory.toLowerCase().includes('transporte')) {
                      customFinancialTip = 'Lazer e transporte são despesas de alta elasticidade. Considere definir um teto semanal compartilhado para passeios e use cupons de fidelidade ou carona programada para aliviar essa conta.';
                    } else if (selectedChartCategory.toLowerCase().includes('vestuário') || selectedChartCategory.toLowerCase().includes('compras')) {
                      customFinancialTip = 'Evite compras por impulso. Aplique a regra das 24 horas: sempre aguarde um dia antes de fechar o carrinho de compras para avaliar se a subcategoria realmente reflete uma necessidade imediata do casal.';
                    }

                    return (
                      <motion.div
                        key={selectedChartCategory}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="bg-[#FAF9F5] rounded-3xl p-5 border border-[#D9D7CE] space-y-4 flex flex-col justify-between h-full"
                      >
                        <div className="space-y-4">
                          {/* Panel Header */}
                          <div className="flex justify-between items-start border-b border-[#EBE9E0] pb-3">
                            <div>
                              <span className="text-[9px] font-black uppercase tracking-widest text-[#8C8A7B]">
                                Análise Profunda • {selectedChartCategory}
                              </span>
                              <h4 className="text-sm font-black text-slate-800 mt-0.5">
                                {countSubs} {countSubs === 1 ? 'Subcategoria Ativa' : 'Subcategorias Ativas'}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedChartCategory(null)}
                              className="text-xs font-extrabold text-slate-400 hover:text-[#C1664A] px-2.5 py-1 bg-white border border-[#EBE9E0] rounded-md transition-all cursor-pointer shadow-3xs"
                            >
                              Fechar
                            </button>
                          </div>

                          {/* Quick numbers widget */}
                          <div className="grid grid-cols-3 gap-2">
                            <div className="p-2.5 bg-white rounded-xl border border-[#EDECDF] text-xs">
                              <span className="text-[8px] uppercase font-black text-[#8C8A7B] block truncate">Representatividade</span>
                              <strong className="text-xs font-bold text-slate-800 font-mono">
                                {activeCatData.pctOfTotal.toFixed(1)}%
                              </strong>
                              <span className="text-[8px] text-[#8C8A7B] block mt-0.5">do total saídas</span>
                            </div>
                            <div className="p-2.5 bg-white rounded-xl border border-[#EDECDF] text-xs">
                              <span className="text-[8px] uppercase font-black text-[#8C8A7B] block truncate">Gasto Líquido</span>
                              <strong className="text-xs font-black text-[#C1664A] font-mono truncate">
                                {formatMoney(totalSpent)}
                              </strong>
                              <span className="text-[8px] text-slate-400 block mt-0.5">neste período</span>
                            </div>
                            <div className="p-2.5 bg-white rounded-xl border border-[#EDECDF] text-xs">
                              <span className="text-[8px] uppercase font-black text-[#8C8A7B] block truncate">Média Mensal</span>
                              <strong className="text-xs font-black text-[#5A5A40] font-mono truncate">
                                {formatMoney(monthlyAverages.categoryAverages[selectedChartCategory] || 0)}
                              </strong>
                              <span className="text-[8px] text-slate-400 block mt-0.5">histórica</span>
                            </div>
                          </div>

                          {/* Subcategory breakdown progress bars */}
                          <div className="space-y-2.5">
                            <span className="text-[10px] font-black text-[#8C8A7B] uppercase tracking-widest block">
                              Distribuição das Subcategorias:
                            </span>
                            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                              {activeCatData.subcategoriesList.map((sub, idx) => {
                                const subAvg = monthlyAverages.subcategoryAverages[selectedChartCategory]?.[sub.subName] || 0;
                                return (
                                  <div key={sub.subName} className="space-y-1">
                                    <div className="flex justify-between text-[11px] font-bold">
                                      <span className="text-slate-700 truncate max-w-[120px] inline-block">{sub.subName}</span>
                                      <span className="font-mono text-slate-500 font-bold">
                                        {formatMoney(sub.amount)} <span className="text-[#8C8A7B] text-[9.5px]">({sub.pctOfCategory.toFixed(0)}%)</span>
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center text-[9px] text-[#8C8A7B] font-extrabold pb-0.5">
                                      <span>Média Histórica:</span>
                                      <span className="font-mono">{formatMoney(subAvg)}/mês</span>
                                    </div>
                                    <div className="w-full h-2 bg-white border border-[#EDECDF] rounded-full overflow-hidden">
                                      <div 
                                        className="h-full rounded-full transition-all duration-500" 
                                        style={{ 
                                          width: `${sub.pctOfCategory}%`,
                                          backgroundColor: activeCatData.color,
                                          opacity: Math.max(0.2, 1 - (idx * 0.15))
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Concentration Gauge Box */}
                          <div className={`p-3 rounded-xl border text-xs space-y-1 ${concentrationColor}`}>
                            <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] tracking-wider">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Coeficiente: {concentrationLabel}</span>
                            </div>
                            <p className="text-[10.5px] leading-relaxed font-medium">
                              {concentrationDesc}
                            </p>
                          </div>
                        </div>

                        {/* Executive Actionable Recommendation Card */}
                        <div className="p-3.5 bg-white rounded-2xl border border-[#EDECDF] text-xs space-y-1.5 shadow-3xs mt-2">
                          <div className="flex items-center gap-1.5 font-extrabold text-[#C1664A]">
                            <Sparkles className="w-4 h-4 shrink-0 animate-pulse" />
                            <span className="text-[10px] uppercase tracking-wider">Recomendação Finanças &amp; CX</span>
                          </div>
                          <p className="text-[11px] text-[#5A5A4C] leading-relaxed font-medium">
                            {customFinancialTip}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })() : (
                    <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-6 text-center text-[#8C8A7B] border border-dashed border-[#D9D7CE] bg-[#FAF9F5] rounded-3xl animate-fadeIn">
                      <div className="p-3 bg-white rounded-2xl border border-[#EBE9E0] text-[#C1664A] shadow-3xs mb-3">
                        <Layers className="w-6 h-6" />
                      </div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Análise de Subcategorias</h4>
                      <p className="text-[11px] text-[#8C8A7B] max-w-xs mt-1">
                        Selecione qualquer categoria de despesa no gráfico ao lado para analisar suas ramificações, taxas de concentração e recomendações financeiras detalhadas.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </motion.div>
        )}

        {/* HISTÓRICO TEMPORAL DINÂMICO */}
        {activeChartMenu === 'historico_dinamico' && moduleSettings.dashboardTrendChart && (
          <motion.div
            key="historico_dinamico"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <HistoricalTrendChart transactions={transactions} categories={categories} />
          </motion.div>
        )}

        {/* HIERARQUIA DE DESPESAS */}
        {activeChartMenu === 'hierarquia' && moduleSettings.dashboardCategoryCharts && (
          <motion.div
            key="hierarquia"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col justify-between mb-6"
          >
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-4 border-b border-[#F5F4EF]">
                <div>
                  <span className="bg-[#5A5A40]/15 text-[#5A5A40] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                    Ramificação de Gastos
                  </span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">
                    🌳 Despesas Realizadas por Categoria
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">
                    Navegue pela hierarquia de todas as categorias e subcategorias registradas este mês.
                  </p>
                </div>

                {/* Responsável filter dropdown and showHoverDetails option toggle */}
                <div className="flex flex-col gap-2 sm:items-end shrink-0">
                  <div className="flex flex-col gap-1 sm:items-end w-full">
                    <label className="text-[9px] font-black uppercase text-[#8C8A7B] tracking-wider block">Responsável:</label>
                    <select
                      id="subcategory-assignee-filter"
                      value={subcategoryAssigneeFilter}
                      onChange={(e) => setSubcategoryAssigneeFilter(e.target.value)}
                      className="w-full sm:w-auto text-xs bg-[#F9F8F4] border border-[#D9D7CE] rounded-xl px-2.5 py-1.5 text-slate-800 font-extrabold focus:outline-none focus:ring-1 focus:ring-[#5A5A40] cursor-pointer shadow-3xs hover:bg-[#F2EFE8] transition-all"
                    >
                      {subcategoryAssigneesList.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 self-start sm:self-auto cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      id="show-hover-details-checkbox"
                      checked={showHoverDetails}
                      onChange={(e) => setShowHoverDetails(e.target.checked)}
                      className="rounded text-[#5A5A40] focus:ring-[#5A5A40] h-3.5 w-3.5 border-[#D9D7CE] cursor-pointer"
                    />
                    <label htmlFor="show-hover-details-checkbox" className="text-[10px] font-black text-[#5A5A40] uppercase tracking-wide cursor-pointer select-none">
                      Exibir Detalhes no Mouse
                    </label>
                  </div>
                </div>
              </div>

              {/* Always-on dynamic filter and total status bar */}
              <div className="mb-4 px-3.5 py-2.5 bg-[#F9F8F4] border border-[#EBE9E0] rounded-2xl flex items-center justify-between text-xs sm:text-[13px]">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <span className={`w-2 h-2 rounded-full ${subcategoryAssigneeFilter !== 'Todos' ? 'bg-indigo-600 animate-pulse' : 'bg-emerald-500'}`} />
                  <span>Visualizando:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                    subcategoryAssigneeFilter === 'Todos' 
                      ? 'bg-slate-200 text-slate-700' 
                      : subcategoryAssigneeFilter === 'Ambos' 
                        ? 'bg-purple-100 text-purple-700' 
                        : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {subcategoryAssigneeFilter}
                  </span>
                </div>
                <div className="font-mono font-black text-slate-800 text-right">
                  Total: <span className="text-[#4A4A35]">{formatMoney(subcategoryFilteredTotal)}</span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {categoryTreeData.map((cat, idx) => {
                  const isExpanded = expandedCategories[cat.name] || false;
                  const hasSubs = cat.subs.length > 0;
                  
                  return (
                    <div key={idx} className="relative hover:z-[90] border border-[#F5F4EF] rounded-xl bg-[#F9F8F4]/30">
                      {/* Root Category Row */}
                      <div 
                        onClick={() => hasSubs && toggleCategoryTreeNode(cat.name)}
                        className={`relative group/cat flex items-center justify-between p-3 cursor-pointer select-none transition-all ${
                          hasSubs ? 'hover:bg-[#F2EFE8]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {hasSubs ? (
                            isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#5A5A40]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#8C8A7B]" />
                            )
                          ) : (
                            <span className="w-4" />
                          )}
                          {isExpanded ? (
                            <FolderOpen className="w-4 h-4 text-[#5A5A40]" />
                          ) : (
                            <Folder className="w-4 h-4 text-[#8C8A7B]" />
                          )}
                          <span className="text-xs font-black text-slate-800">{cat.name}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-slate-800">
                            {formatMoney(cat.totalSpent)}
                          </span>
                          {cat.limit > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-[#EBE9E0] text-slate-600 font-bold font-mono">
                              {Math.round(cat.percentage)}%
                            </span>
                          )}
                        </div>

                        {/* Hover detail tag for Category */}
                        {showHoverDetails && cat.txs && cat.txs.length > 0 && (
                          <div className="absolute right-2 top-11 z-[100] w-72 bg-[#1F2937] text-white text-[11px] p-3.5 rounded-2xl shadow-xl border border-slate-700 pointer-events-none opacity-0 group-hover/cat:opacity-100 transition-all duration-200 space-y-1.5 font-sans leading-tight normal-case text-left">
                            <p className="font-extrabold uppercase text-[9px] tracking-wider text-slate-400 border-b border-slate-700 pb-1.5 flex justify-between items-center">
                              <span>Lançamentos em {cat.name}</span>
                              <span className="font-mono bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded font-black">{cat.txs.length} itens</span>
                            </p>
                            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                              {cat.txs.map((tx: any, tIdx: number) => (
                                <div key={tIdx} className="flex justify-between items-center gap-2 border-b border-slate-800/40 py-0.5">
                                  <span className="truncate max-w-[170px] font-semibold text-slate-200">
                                    {tx.description}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {tx.assignee && (
                                      <span className="text-[8.5px] bg-slate-800 text-slate-400 font-bold px-1 rounded transform scale-90">
                                        {tx.assignee}
                                      </span>
                                    )}
                                    <span className="font-mono font-bold text-emerald-400">
                                      {formatMoney(tx.amount)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Hierarchical Subcategory tree nodes */}
                      {isExpanded && hasSubs && (
                        <div className="pl-6 pr-4 pb-3 pt-1 border-t border-[#F5F4EF]/70 bg-white space-y-2">
                          {cat.subs.map((sub, sIdx) => {
                            const isLast = sIdx === cat.subs.length - 1;
                            return (
                              <div key={sIdx} className="relative hover:z-[95] group/sub flex items-center text-xs justify-between py-1.5 px-2 rounded-lg hover:bg-[#F9F8F4] transition-all cursor-pointer">
                                {/* Left segment showing tree connector line */}
                                <div className="flex items-center gap-2 text-[#8C8A7B] overflow-hidden">
                                  <span className="font-mono text-slate-300 select-none">
                                    {isLast ? '└──' : '├──'}
                                  </span>
                                  <span className="font-semibold text-slate-600 truncate group-hover/sub:text-slate-900">
                                    {sub.name}
                                  </span>
                                  {sub.count > 0 && (
                                    <span className="text-[8.5px] text-[#8C8A7B] font-bold bg-[#F2EFE8] px-1.5 py-0.2 rounded-sm font-mono scale-90">
                                      {sub.count}x
                                    </span>
                                  )}
                                </div>

                                {/* Right segment showing sum and weight inside category */}
                                <div className="flex items-center gap-3 font-mono text-[11px]">
                                  <span className="font-bold text-slate-800">{formatMoney(sub.spent)}</span>
                                  <span className="text-[10px] text-[#8C8A7B] bg-[#F9F8F4] border border-[#EBE9E0] px-1.5 py-0.2 rounded w-[45px] text-right font-black">
                                    {Math.round(sub.percentage)}%
                                  </span>
                                </div>

                                {/* Hover detail tag for Subcategory list of items */}
                                {showHoverDetails && sub.txs && sub.txs.length > 0 && (
                                  <div className="absolute right-2 top-8 z-[110] w-64 bg-[#1F2937] text-white text-[11px] p-3 rounded-2xl shadow-xl border border-slate-700 pointer-events-none opacity-0 group-hover/sub:opacity-100 transition-all duration-200 space-y-1.5 font-sans leading-tight normal-case text-left">
                                    <p className="font-extrabold uppercase text-[9px] tracking-wider text-slate-400 border-b border-slate-700 pb-1 flex justify-between items-center">
                                      <span>Gasto Detalhado: {sub.name}</span>
                                      <span className="font-mono bg-slate-800 text-slate-300 px-1.5 rounded">{sub.count}x</span>
                                    </p>
                                    <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                                      {sub.txs.map((tx: any, tIdx: number) => (
                                        <div key={tIdx} className="flex justify-between items-center gap-2 border-b border-slate-800/40 py-0.5">
                                          <span className="truncate max-w-[140px] font-semibold text-slate-200">
                                            {tx.description}
                                          </span>
                                          <span className="font-mono font-bold text-emerald-400 shrink-0">
                                            {formatMoney(tx.amount)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {isExpanded && !hasSubs && (
                        <div className="pl-12 pr-4 py-2.5 text-[11px] text-[#8C8A7B] italic border-t border-[#F5F4EF]/70 bg-white">
                          Nenhum gasto registrado em subcategorias de {cat.name} este mês.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 text-[10px] text-slate-500 bg-[#F9F8F4] p-3 rounded-xl border border-[#EBE9E0] leading-relaxed flex items-center gap-1.5 font-medium">
              <Info className="w-3.5 h-3.5 text-[#5A5A40] shrink-0" />
              <span>Clique nas linhas das categorias com o ícone de pasta para expandir ou recolher as despesas detalhadas.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </>
      )}

          {/* TWO COLUMN FLOW AND HISTORICAL GRAPH SETS (View 2 & View 9) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 2. Fluxo de Caixa Projetado card (View 2) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs">
              <div className="mb-4">
                <span className="bg-[#5A5A40]/10 text-[#5A5A40] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Previsibilidade</span>
                <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Fluxo de Caixa Projetado (Próximos 6 Meses)</h3>
                <p className="text-xs text-[#8C8A7B]">Estimativa calculada com base nas receitas e despesas com recorrência ativada.</p>
              </div>

              <div className="space-y-3.5 pt-2">
                {projectedCashFlow.map((proj, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl border border-[#F5F4EF] hover:bg-[#F9F8F4]/50 transition-colors">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#5A5A40]"></div>
                      <span className="text-xs font-black text-slate-800">{proj.month}</span>
                    </div>

                    {/* Progress representation */}
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex flex-col text-right text-[10px] text-slate-500">
                        <span>Rec: <span className="text-[#7A8F7A] font-bold">+{formatMoney(proj.income)}</span></span>
                        <span>Desp: <span className="text-[#C1664A] font-bold">-{formatMoney(proj.expense)}</span></span>
                      </div>
                      
                      <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-md ${proj.net >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                        {proj.net >= 0 ? '+' : ''}{formatMoney(proj.net)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 9. Tendência Histórica Mês a Mês (View 9) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs">
              <div className="mb-4">
                <span className="bg-[#7A8F7A]/15 text-[#526352] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Evolução Histórica</span>
                <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Tendência Realizada Ano Corrente</h3>
                <p className="text-xs text-[#8C8A7B]">Comparativo mensal de receitas e despesas liquidadas de janeiro a dezembro.</p>
              </div>

              {/* Graphic container with vertical micro-bars for all 12 months */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5 pt-4">
                {historicalTrend.map((h, idx) => {
                  const maxVal = Math.max(...historicalTrend.map(x => Math.max(x.income, x.expense)), 1000);
                  const hIncomePct = (h.income / maxVal) * 80; // normalized to 80px container height
                  const hExpensePct = (h.expense / maxVal) * 80;

                  return (
                    <div 
                      key={idx} 
                      onClick={() => onSetMonth(h.month)} 
                      className={`flex flex-col items-center p-1 rounded-lg transition-all cursor-pointer ${selectedMonth === h.month ? 'bg-[#F2EFE8] border border-[#D9D7CE]' : 'hover:bg-[#F9F8F4]'}`}
                    >
                      {/* Interactive visual vertical bar */}
                      <div className="h-20 w-full flex items-end justify-center gap-0.5 relative">
                        <div 
                          style={{ height: `${hIncomePct}px` }}
                          className="w-1.5 bg-[#7A8F7A] rounded-t-xs"
                          title={`Receitas em ${h.month}: ${formatMoney(h.income)}`}
                        ></div>
                        <div 
                          style={{ height: `${hExpensePct}px` }}
                          className="w-1.5 bg-[#C1664A] rounded-t-xs"
                          title={`Despesas em ${h.month}: ${formatMoney(h.expense)}`}
                        ></div>
                      </div>

                      <span className="text-[9px] font-semibold text-[#8C8A7B] uppercase mt-2">{h.month.slice(0, 3)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Legenda dos Dados do Gráfico com Fonte Reduzida */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 mt-4 pt-3 border-t border-[#F5F4EF] text-[9.5px] font-extrabold text-[#7A786B] uppercase tracking-wider">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#7A8F7A]"></span>
                  <span>Receitas Realizadas</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C1664A]"></span>
                  <span>Despesas Realizadas</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded bg-[#F2EFE8] border border-[#D9D7CE]"></span>
                  <span>Mês Ativo ({selectedMonth})</span>
                </div>
              </div>

              {/* Considerações Relevantes sobre a Análise de Números do Mês Corrente */}
              <div className="mt-4 p-4 rounded-2xl bg-[#F9F8F4] border border-[#EBE9E0] text-[11px] text-[#5A5A4C] space-y-2.5">
                <div className="flex items-center gap-1.5 text-[#5A5A40]">
                  <Info className="w-4 h-4 text-[#5A5A40]" />
                  <span className="font-extrabold uppercase text-[9.5px] tracking-wider">Análise dos Números do Mês de {selectedMonth}</span>
                </div>

                <p className="leading-relaxed font-semibold">
                  O fluxo consolidado de <strong>{selectedMonth}</strong> indica arrecadações totais de <strong className="text-emerald-800 font-mono font-bold">{formatMoney(currentStats.incomeRealized)}</strong> contra despesas pagas consolidadas de <strong className="text-[#C1664A] font-mono font-bold">{formatMoney(currentStats.expenseRealized)}</strong>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 bg-white rounded-xl border border-[#EDECDF] space-y-1">
                    <span className="text-[9px] uppercase font-black text-slate-400 block">Eficiência do Orçamento</span>
                    <p className="text-slate-600 font-medium">
                      Liquidou <strong className="font-bold text-slate-800 font-mono">{currentStats.expensePlanned > 0 ? Math.round((currentStats.expenseRealized / currentStats.expensePlanned) * 100) : 0}%</strong> da despesa planejada para o mês ({formatMoney(currentStats.expensePlanned)} planejado). 
                      {currentStats.expenseRealized > currentStats.expensePlanned ? " Limite ultrapassado." : " Gastos sob controle."}
                    </p>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-[#EDECDF] space-y-1">
                    <span className="text-[9px] uppercase font-black text-slate-400 block font-mono">Balanço do Período</span>
                    <p className="text-slate-600 font-medium">
                      Resultado líquido bruto atual de <strong className={`font-bold font-mono ${currentStats.netRealized >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{formatMoney(currentStats.netRealized)}</strong>.
                      {currentStats.netRealized >= 0 ? " Superavitário, favorável para poupar." : " Alerta de saldo negativo."}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-[#8C8A7B] flex flex-wrap items-center justify-between pt-1 border-t border-[#F5F4EF] gap-2">
                  <span>Média de Receitas no Ano: <strong className="font-extrabold font-mono text-slate-700">{formatMoney(historicalTrend.reduce((sum, h) => sum + h.income, 0) / 12)}</strong></span>
                  <span>Poupança Planejada: <strong className="font-extrabold font-mono text-slate-700">{formatMoney(currentStats.netPlanned)}</strong></span>
                </div>
              </div>

              <div className="mt-4 p-3.5 bg-[#F9F8F4]/70 rounded-2xl border border-[#EBE9E0] flex justify-between text-xs text-[#5A5A40]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7A8F7A]"></span>
                  <span>Receita Média Realizada</span>
                </div>
                <span className="font-extrabold font-mono">
                  {formatMoney(historicalTrend.reduce((sum, h) => sum + h.income, 0) / 12)}
                </span>
              </div>
            </div>

          </div>

          {/* BUDGET VS DEPLOY / CATEGORY DISTRIBUTION GRID (View 3 & View 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* 3. Planejado vs. Realizado Comparativo por Categoria (View 3) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="bg-[#C1664A]/10 text-[#C1664A] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Envelopes de Gasto</span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Planejado vs. Realizado (Limites Mensais)</h3>
                  <p className="text-xs text-[#8C8A7B]">Valores alocados contra gastos realizados efetivamente por categoria de despesas.</p>
                </div>

                <div className="space-y-4 pt-2">
                  {categoryBudgets.map((cat, idx) => {
                    const limitVal = cat.limit || cat.planned || 1;
                    const pct = (cat.realized / limitVal) * 100;
                    
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-800">{cat.name}</span>
                          <span className="text-[#8C8A7B] font-mono font-medium">
                            <span className="font-extrabold text-[#3D3D3D]">{formatMoney(cat.realized)}</span> / {formatMoney(limitVal)}
                          </span>
                        </div>

                        {/* Comparative progress double line indicators */}
                        <div className="relative w-full h-3 bg-[#F5F4EF] rounded-full overflow-hidden border border-[#EBE9E0]">
                          <div 
                            style={{ width: `${Math.min(pct, 100)}%` }}
                            className={`h-full rounded-full transition-all duration-300 ${cat.exceeded ? 'bg-rose-500' : 'bg-[#5A5A40]'}`}
                          ></div>
                        </div>

                        {/* Sub-text stats percentage */}
                        <div className="flex justify-between text-[9px] font-bold">
                          <span className={`${cat.exceeded ? 'text-rose-600' : 'text-[#8C8A7B]'}`}>
                            {cat.exceeded ? 'Limite estourado!' : `${Math.round(pct)}% consumido`}
                          </span>
                          {!cat.exceeded && (
                            <span className="text-[#7A8F7A]">Sobra: {formatMoney(limitVal - cat.realized)}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 5. Distribuição por categorias - Proporção visual de gastos (View 5) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="bg-purple-100 text-purple-700 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Análise de Peso</span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Distribuição Proporcional de Despesas</h3>
                  <p className="text-xs text-[#8C8A7B]">Identifique as maiores torneiras abertas no orçamento familiar neste mês.</p>
                </div>

                <div className="space-y-3.5 pt-2">
                  {/* High fidelity horizontal proportionate split list */}
                  {categoryDistribution.distribution.map((cat, idx) => {
                    return (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl border border-[#F5F4EF]">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${cat.color ? cat.color.split(' ')[0] : 'bg-[#5A5A40]'}`}></div>
                          <span className="text-xs font-bold text-slate-800">{cat.name}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-mono text-slate-500 font-bold">
                            {formatMoney(cat.realized)}
                          </span>
                          <span className="text-xs font-black text-[#5A5A40] bg-[#F2EFE8] px-2 py-0.5 rounded border border-[#D9D7CE] font-mono min-w-[50px] text-center">
                            {Math.round(cat.percentage)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {categoryDistribution.distribution.length === 0 && (
                    <div className="py-12 text-center italic text-[#8C8A7B] text-xs">
                      Não há despesas realizadas registradas em {selectedMonth} para calcular a distribuição.
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100 flex justify-between text-xs text-purple-900">
                <span className="font-bold">Total Despendido Efetivo:</span>
                <span className="font-extrabold font-mono">{formatMoney(categoryDistribution.totalSpent)}</span>
              </div>
            </div>

          </div>

          {/* TERCEIRA LINHA: Divisão de Custos e Sugestão de Migração de Contas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

            {/* Divisão de Custos Card */}
            {moduleSettings.dashboardSpousesProportion && (
              <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                    <div>
                      <span className="bg-[#5A5A40]/15 text-[#5A5A40] text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded">Divisão por Responsável</span>
                      <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Análise de Custos & Ajuste de Casal</h3>
                      <p className="text-xs text-[#8C8A7B]">Divisão sugerida com base nos salários de {fairProportionAnalysis.memberA} e {fairProportionAnalysis.memberB}.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab2('proporcional')}
                      className="text-xs font-black uppercase tracking-wider text-[#5A5A40] hover:text-[#4A4A33] px-3.5 py-1.5 bg-[#F2EFE8] hover:bg-[#EBE9E0] border border-[#D9D7CE] rounded-lg transition-all flex items-center gap-1.5 shadow-3xs"
                    >
                      <Scale className="w-3.5 h-3.5 shrink-0" />
                      <span>Detalhar</span>
                    </button>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="p-4 rounded-2xl bg-[#F9F8F4] border border-[#EBE9E0] space-y-3">
                      <span className="text-[11px] uppercase font-extrabold text-[#8C8A7B] block">Capacidade por Rendimento</span>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-800">
                            <span>{fairProportionAnalysis.memberA}</span>
                            <span>{Math.round(fairProportionAnalysis.ratioA_Ideal)}% ({formatMoney(fairProportionAnalysis.incA)})</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
                            <div className="bg-[#5A5A40] h-full" style={{ width: `${fairProportionAnalysis.ratioA_Ideal}%` }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-800">
                            <span>{fairProportionAnalysis.memberB}</span>
                            <span>{Math.round(fairProportionAnalysis.ratioB_Ideal)}% ({formatMoney(fairProportionAnalysis.incB)})</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
                            <div className="bg-[#7A8F7A] h-full" style={{ width: `${fairProportionAnalysis.ratioB_Ideal}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200">
                      <div className="flex items-center gap-1.5 text-amber-800 font-extrabold text-xs mb-2">
                        <Scale className="w-4 h-4 text-amber-700" />
                        <span>Rateio Compartilhado Justo sugerido</span>
                      </div>
                      <p className="text-xs text-[#7A786B] leading-relaxed">
                        Com base nos respectivos proventos, as despesas sob responsabilidade de 'Ambos' ({formatMoney(fairProportionAnalysis.jointExpense)}) devem ser arcadas em:
                      </p>
                      <div className="grid grid-cols-2 gap-4 mt-3 text-xs">
                        <div>
                          <span className="text-[#8C8A7B] block">{fairProportionAnalysis.memberA} paga:</span>
                          <span className="font-extrabold text-slate-800 font-mono">{formatMoney(fairProportionAnalysis.fairShareA)}</span>
                        </div>
                        <div>
                          <span className="text-[#8C8A7B] block">{fairProportionAnalysis.memberB} paga:</span>
                          <span className="font-extrabold text-slate-800 font-mono">{formatMoney(fairProportionAnalysis.fairShareB)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sugestão de Migração de Contas Card */}
            <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Sugestões de Ajuste</span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1 flex items-center gap-1.5">
                    <Shuffle className="w-4 h-4 text-emerald-600 animate-pulse" />
                    Sugestão de Migração de Contas
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">Transfira faturas para restaurar a equidade financeira sem transferências de PIX.</p>
                </div>

                <div className="py-4 px-4 bg-[#F9F8F4] border border-[#EBE9E0] rounded-2xl space-y-3.5">
                  {/* Imbalance Highlight */}
                  <div className="flex items-center justify-between p-3 bg-red-50/50 rounded-xl border border-rose-100 text-xs">
                    <div>
                      <span className="text-slate-500 font-semibold block text-[10px]">Desequilíbrio Atual:</span>
                      <strong className="text-rose-700 font-mono text-sm">{formatMoney(compensationMigration.imbalance)}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block text-[10px]">Sugerir repasse de:</span>
                      <span className="font-extrabold text-slate-800">{compensationMigration.overContributor}</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pt-0.5">
                    💡 Contas recomendadas para {compensationMigration.underContributor.toUpperCase()} assumir:
                  </span>

                  {/* List of recommended bills */}
                  <div className="space-y-2.5">
                    {compensationMigration.suggestedBills.map((bill) => (
                      <div 
                        key={bill.id}
                        className="bg-white p-3 rounded-xl border border-[#EBE9E0] hover:border-emerald-300 transition-all flex items-center justify-between gap-3 text-xs shadow-3xs hover:scale-95 duration-100 cursor-pointer"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.2 rounded font-mono truncate max-w-[120px]">
                              {bill.category}
                            </span>
                            {bill.recurring && (
                              <span className="text-[9px] bg-sky-50 text-sky-700 font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5 whitespace-nowrap">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                                Recorrente
                              </span>
                            )}
                          </div>
                          <p className="font-black text-slate-800 truncate" title={bill.description}>{bill.description}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Se transferido: reduziria o saldo para <span className="font-mono font-bold text-emerald-700">{formatMoney(bill.newImbalance)}</span></p>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1 shrink-0 font-mono">
                          <span className="font-black text-slate-900">{formatMoney(bill.amount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* QUARTA LINHA: Resumos totais e bento métricas */}
          {moduleSettings.dashboardSummaryCards && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            
            {/* 1. Planned Revenues vs Realized */}
            <div className="bg-white rounded-3xl p-5 border border-[#EBE9E0] shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <span className="p-2 bg-[#7A8F7A]/15 text-[#526352] rounded-xl border border-[#7A8F7A]/10">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-[#5A5A40] uppercase tracking-wider">Mapeamento de Receitas</h3>
                  <p className="text-[10px] text-[#8C8A7B]">Previsão atual para {selectedMonth}</p>
                </div>
              </div>

              <div>
                <span className="text-2xl font-black text-slate-900 block font-mono">
                  {formatMoney(currentStats.incomePlanned)}
                </span>
                
                <div className="flex items-center gap-1.5 mt-2.5">
                  <div className="w-full bg-[#F5F4EF] rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-[#7A8F7A] h-full rounded-full transition-all duration-300"
                      style={{ width: `${currentStats.incomePlanned > 0 ? (currentStats.incomeRealized / currentStats.incomePlanned) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-[#526352] shrink-0">
                    {currentStats.incomePlanned > 0 ? Math.round((currentStats.incomeRealized / currentStats.incomePlanned) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F5F4EF] flex items-center justify-between text-[11px] text-[#7A786B]">
                <span>Confirmado Recebido:</span>
                <span className="font-extrabold font-mono text-emerald-800">{formatMoney(currentStats.incomeRealized)}</span>
              </div>
            </div>

            {/* 2. Planned Expenses vs Paid */}
            <div className="bg-white rounded-3xl p-5 border border-[#EBE9E0] shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <span className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
                  <TrendingDown className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-[#5A5A40] uppercase tracking-wider">Comprometimento de Gastos</h3>
                  <p className="text-[10px] text-[#8C8A7B]">Despesas do mês de {selectedMonth}</p>
                </div>
              </div>

              <div>
                <span className="text-2xl font-black text-slate-900 block font-mono">
                  {formatMoney(currentStats.expensePlanned)}
                </span>
                
                <div className="flex items-center gap-1.5 mt-2.5">
                  <div className="w-full bg-[#F5F4EF] rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-rose-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${currentStats.expensePlanned > 0 ? (currentStats.expenseRealized / currentStats.expensePlanned) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-rose-700 shrink-0">
                    {currentStats.expensePlanned > 0 ? Math.round((currentStats.expenseRealized / currentStats.expensePlanned) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F5F4EF] flex items-center justify-between text-[11px] text-[#7A786B]">
                <span>Total Liquidado:</span>
                <span className="font-extrabold font-mono text-rose-800">{formatMoney(currentStats.expenseRealized)}</span>
              </div>
            </div>

            {/* 3. Economy Rate & Net balance */}
            <div className="bg-white rounded-3xl p-5 border border-[#EBE9E0] shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <span className="p-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-100">
                  <Coins className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-[#5A5A40] uppercase tracking-wider">Taxa de Poupança Familiar</h3>
                  <p className="text-[10px] text-[#8C8A7B]">Sobra planejada para reservar</p>
                </div>
              </div>

              <div>
                <span className={`text-2xl font-black block font-mono ${currentStats.netPlanned >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {formatMoney(currentStats.netPlanned)}
                </span>
                
                <div className="mt-2 text-xs flex justify-between items-center text-[#7A786B]">
                  <span>Poupança do Mês:</span>
                  <span className="font-bold text-slate-900">
                    {currentStats.incomePlanned > 0 ? Math.round((currentStats.netPlanned / currentStats.incomePlanned) * 100) : 0}% da renda
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F5F4EF] flex items-center justify-between text-[11px] text-[#7A786B]">
                <span>Status Atual Real:</span>
                <span className={`font-extrabold font-mono ${currentStats.netRealized >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {formatMoney(currentStats.netRealized)}
                </span>
              </div>
            </div>

          </div>
          )}

          {/* SUB-CATEGORIES SECTION: Essential Items Tracker */}
          {/* 2. Specialized Monitoring of Critical Essentials: Açougue, Mercado, Horti-frutti e Farmácia */}
          <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col justify-between mb-6">
            <div>
              <div className="mb-4">
                <span className="bg-amber-100 text-amber-800 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                  Itens Críticos de Abastecimento
                </span>
                <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">
                  🛒 Monitor de Compras/Casa
                </h3>
                <p className="text-xs text-[#8C8A7B]">
                  Acompanhamento executivo isolado para subcategorias essenciais do dia a dia familiar.
                </p>
              </div>

              {/* Grid stats for the 2 critical subcategories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-4">
                {criticalSubcategoriesAnalysis.items.map((item, idx) => {
                  return (
                    <div key={idx} className="p-3 bg-[#F9F8F4] border border-[#EBE9E0] rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#5A5A40] uppercase tracking-wide truncate mt-0.5">
                          {item.name}
                        </span>
                        <span className="text-[9px] font-mono shrink-0 px-1 py-0.2 bg-white border border-[#EBE9E0] rounded font-extrabold text-[#7A786B]">
                          {item.count} Lç.
                        </span>
                      </div>

                      <div>
                        <div className="flex justify-between items-baseline min-h-[1.25rem]">
                          <span className="text-sm font-mono font-black text-slate-800 block">
                            {formatMoney(item.spent)}
                          </span>
                        </div>
                        
                        {/* Progress gauge with custom target feedback and transbordo */}
                        <div className="w-full bg-[#EBE9E0] h-3 rounded-lg overflow-hidden mt-1.5 relative flex">
                          {/* Normal spend up to limit (represented as max 75% of container width) */}
                          <div 
                            className="h-full bg-[#7A8F7A] transition-all duration-300"
                            style={{ width: `${Math.min((item.spent / item.limit) * 75, 75)}%` }}
                          />
                          
                          {/* Overflow spend (transbordo) filling remaining 25% height */}
                          {item.exceeded && (
                            <div 
                              className="h-full bg-rose-500 animate-pulse transition-all duration-300"
                              style={{ width: `${Math.min(((item.spent - item.limit) / item.limit) * 75, 25)}%` }}
                            />
                          )}

                          {/* Reference marker line */}
                          <div 
                            className="absolute top-0 bottom-0 w-[1.5px] bg-slate-900 z-10" 
                            style={{ left: '75%' }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[8px] font-bold text-slate-500 mt-1 font-mono">
                          <span>Ref: {formatMoney(item.limit)}</span>
                          {item.exceeded ? (
                            <span className="text-rose-600 font-extrabold">+{formatMoney(item.spent - item.limit)}</span>
                          ) : (
                            <span>{Math.round(item.percentage)}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Consolidated budget meter of Essentials */}
              <div className="pt-3 border-t border-[#F5F4EF] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#7A786B] uppercase tracking-wide">Consolidado Cesta Essencial</span>
                  <span className="font-mono text-slate-800">
                    <strong className="font-extrabold text-slate-800">{formatMoney(criticalSubcategoriesAnalysis.totalSpent)}</strong> / {formatMoney(criticalSubcategoriesAnalysis.totalLimit)}
                  </span>
                </div>

                {/* Progressive total indicator bar */}
                <div className="w-full bg-[#F5F4EF] h-4.5 rounded-xl border border-[#EBE9E0] relative overflow-hidden flex">
                  {/* Normal base spending (mapped up to 75% width) */}
                  <div 
                    className={`h-full transition-all duration-300 ${
                      criticalSubcategoriesAnalysis.isOverLimit ? 'bg-[#5A5A40]' : 'bg-[#5A5A40]'
                    }`}
                    style={{ 
                      width: `${Math.min((criticalSubcategoriesAnalysis.totalSpent / Math.max(criticalSubcategoriesAnalysis.totalLimit, 1)) * 75, 75)}%` 
                    }}
                  />

                  {/* Overflow segment (transbordo) mapped into index limit above 75% */}
                  {criticalSubcategoriesAnalysis.isOverLimit && (
                    <div 
                      className="h-full bg-rose-500 animate-pulse transition-all duration-300"
                      style={{ 
                        width: `${Math.min(((criticalSubcategoriesAnalysis.totalSpent - criticalSubcategoriesAnalysis.totalLimit) / Math.max(criticalSubcategoriesAnalysis.totalLimit, 1)) * 75, 25)}%` 
                      }}
                    />
                  )}

                  {/* Reference marker line */}
                  <div 
                    className="absolute top-0 bottom-0 w-[2.5px] bg-slate-900 z-10" 
                    style={{ left: '75%' }}
                  >
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[7px] font-black bg-slate-950 text-white px-1 rounded uppercase tracking-wider scale-75 origin-top">
                      Ref
                    </span>
                  </div>
                </div>

                {/* Label for target and transbordo */}
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-500">
                  <span>Meta Limite: {formatMoney(criticalSubcategoriesAnalysis.totalLimit)}</span>
                  {criticalSubcategoriesAnalysis.isOverLimit ? (
                    <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 font-extrabold">
                      Transbordo: +{formatMoney(criticalSubcategoriesAnalysis.totalSpent - criticalSubcategoriesAnalysis.totalLimit)}
                    </span>
                  ) : (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 italic">
                      Dentro da Meta
                    </span>
                  )}
                </div>

                {/* Summary commentary on subsistence spending */}
                <div className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
                  criticalSubcategoriesAnalysis.isOverLimit 
                    ? 'bg-rose-50/50 border-rose-100 text-rose-950 font-semibold' 
                    : 'bg-[#5A5A40]/5 border-[#5A5A40]/10 text-slate-700'
                }`}>
                  {criticalSubcategoriesAnalysis.isOverLimit ? (
                    <p>
                      ⚠️ Alerta de Consumo: O gasto de compras/casa combinado em {selectedMonth} superou a estimativa planejada de {formatMoney(criticalSubcategoriesAnalysis.totalLimit)} em <strong>{formatMoney(criticalSubcategoriesAnalysis.totalSpent - criticalSubcategoriesAnalysis.totalLimit)}</strong>. Foco em reduzir compras acessórias.
                    </p>
                  ) : (
                    <p>
                      ✅ Consumo residencial está dentro das metas de compras e casa seguras deste mês! Gasto atual representa <strong>{Math.round((criticalSubcategoriesAnalysis.totalSpent / Math.max(criticalSubcategoriesAnalysis.totalLimit, 1)) * 100)}%</strong> do orçamento de {formatMoney(criticalSubcategoriesAnalysis.totalLimit)}.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Collapsible details list of matches */}
            <div className="mt-4 pt-3 border-t border-[#F5F4EF] flex items-center justify-between text-[10px] text-slate-500">
              <span>Rastreando Açougue, Mercado, Hortifruti e Farmácia</span>
              <span className="font-bold underline cursor-pointer hover:text-slate-900" onClick={() => {
                const bulletList = criticalSubcategoriesAnalysis.items.flatMap(i => i.txs).map(t => 
                  `• [Dia ${t.dueDate}] ${t.description} - ${formatMoney(t.amount)} (${t.subCategory || 'Não Especificado'})`
                ).join('\n');
                alert(
                  `Lançamentos de Compras/Casa Encontrados (${selectedMonth}):\n\n` + 
                  (bulletList || "Nenhum lançamento qualificado para estas subcategorias neste mês.")
                );
              }}>
                Ver Todos os Lançamentos ({criticalSubcategoriesAnalysis.items.reduce((sum, i) => sum + i.count, 0)})
              </span>
            </div>
          </div>

          {/* INTEL ALERTS & METAS FINANCES GRID (View 7 & View 8) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* 7. Riscos e alertas inteligentes (View 7) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="bg-[#C1664A]/10 text-[#C1664A] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Conselheiro Virtual</span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Riscos & Alertas Inteligentes</h3>
                  <p className="text-xs text-[#8C8A7B]">Destaques em tempo real para categorias críticas ou desvios de planejamento financeiro.</p>
                </div>

                <div className="space-y-3 pt-2">
                  {smartAlerts.map((alert, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-xl border flex gap-3 text-xs leading-relaxed ${
                        alert.type === 'danger' 
                          ? 'bg-rose-50 border-rose-200 text-rose-900' 
                          : alert.type === 'warning' 
                            ? 'bg-amber-50 border-amber-200 text-amber-900' 
                            : 'bg-emerald-50 border-emerald-200 text-[#526352]'
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {alert.type === 'danger' && <ShieldAlert className="w-4 h-4" />}
                        {alert.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
                        {alert.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
                      </div>

                      <div className="space-y-1">
                        <span className="font-black uppercase tracking-wide block text-[11px]">{alert.title}</span>
                        <span>{alert.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 8. Metas Financeiras (View 8) */}
            <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-xs flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="bg-[#7A8F7A]/15 text-[#526352] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Objetivos e Sonhos</span>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35] mt-1">Metas Ativas da Família</h3>
                  <p className="text-xs text-[#8C8A7B]">Progresso acumulado de objetivos como reserva de emergência, viagens ou imóvel.</p>
                </div>

                <div className="space-y-4 pt-2">
                  {goals.slice(0, 3).map((goal, idx) => {
                    const pct = Math.min((goal.current / goal.target) * 100, 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-800">{goal.title}</span>
                          <span className="text-[#8C8A7B] font-semibold font-mono">
                            <span className="text-slate-900 font-extrabold">{formatMoney(goal.current)}</span> / {formatMoney(goal.target)}
                          </span>
                        </div>

                        {/* Beautiful meta progress bar */}
                        <div className="w-full h-3 bg-[#F5F4EF] rounded-full overflow-hidden border border-[#EBE9E0] relative">
                          <div 
                            style={{ width: `${pct}%` }}
                            className="h-full bg-[#5A5A40] rounded-full transition-all duration-300"
                          ></div>
                        </div>

                        <div className="flex justify-between text-[9px] font-extrabold text-[#8C8A7B]">
                          <span>{Math.round(pct)}% concluído</span>
                          <span>Faltam: {formatMoney(goal.target - goal.current)}</span>
                        </div>
                      </div>
                    );
                  })}

                  {goals.length === 0 && (
                    <div className="py-12 text-center text-xs italic text-[#8C8A7B]">
                      Nenhuma meta adicionada! Deseja planejar um objetivo na aba de Metas?
                    </div>
                  )}
                </div>
              </div>

              <button 
                onClick={() => onNavigateToTab('budgets')}
                className="mt-6 w-full text-center text-xs text-[#5A5A40] hover:text-[#4A4A33] font-bold border border-[#D9D7CE] py-2 rounded-xl hover:bg-[#F5F4EF]"
              >
                Gerenciar Objetivos & Metas
              </button>
            </div>

          </div>

          {/* 4. Timeline list of imminent items (View 4) */}
          <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="bg-[#5A5A40]/10 text-[#5A5A40] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Timeline Ativo</span>
                <h3 className="text-lg font-serif font-bold text-[#4A4A35] mt-1">Próximos Vencimentos & Contas Recorrentes</h3>
                <p className="text-xs text-[#8C8A7B]">Todos os lançamentos ordenados por dia para o mês de {selectedMonth}.</p>
              </div>
              <button
                onClick={() => onNavigateToTab('planner')}
                className="text-xs font-bold text-[#5A5A40] hover:text-[#4A4A33]"
              >
                Ver tudo no Planejador
              </button>
            </div>

            <div className="space-y-3 pt-2">
              {upcomingBills.slice(0, 5).map((t, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border transition-all ${
                    t.overdue 
                      ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-100/50' 
                      : t.status === 'Realizado' 
                        ? 'bg-emerald-50/25 border-emerald-500/20 text-emerald-800' 
                        : 'bg-white border-[#F5F4EF] hover:bg-[#F9F8F4]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-2 rounded-xl text-center font-black text-xs border ${
                      t.overdue 
                        ? 'bg-rose-100 border-rose-300 text-rose-800' 
                        : 'bg-[#F2EFE8] border-[#D9D7CE] text-[#5A5A40]'
                    }`}>
                      <span className="text-[8px] uppercase block">DIA</span>
                      <span className="text-sm font-mono">{t.dueDate}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-800 text-sm">{t.description}</span>
                        {t.overdue && (
                          <span className="bg-rose-100 text-rose-800 font-extrabold text-[8px] uppercase px-1.5 py-0.5 rounded border border-rose-200 flex items-center gap-0.5">
                            <AlertCircle className="w-2.5 h-2.5" />
                            <span>Vencido!</span>
                          </span>
                        )}
                        {t.recurring && (
                          <span className="bg-[#7A8F7A]/15 text-[#526352] font-black text-[8px] uppercase px-1.5 py-0.5 rounded border border-[#7A8F7A]/25">
                            Recorrente
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-medium">
                        <span className="bg-slate-100 px-1.5 py-0.5 text-slate-600 rounded border border-slate-200">{t.assignee}</span>
                        <span>•</span>
                        <span>{t.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 mt-3 sm:mt-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#F5F4EF]">
                    <span className={`text-sm font-black font-mono ${t.type === 'receita' ? 'text-emerald-700' : 'text-slate-900'}`}>
                      {t.type === 'receita' ? '+' : '-'}{formatMoney(t.amount)}
                    </span>

                    <button
                      onClick={() => onToggleStatus(t.id)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all shadow-3xs flex items-center gap-1.5 ${
                        t.status === 'Realizado'
                          ? 'bg-[#7A8F7A] text-white'
                          : 'bg-[#5A5A40] text-white hover:bg-[#4A4A33]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.status === 'Realizado' ? 'Pago' : 'Pendente'}</span>
                    </button>
                  </div>
                </div>
              ))}

              {upcomingBills.length === 0 && (
                <div className="py-12 text-center text-xs italic text-[#8C8A7B]">
                  Nenhuma conta registrada neste mês. Use o planejador para criar lançamentos!
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'recorrentes' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-3xl border border-[#EBE9E0] shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-4 mb-3 pb-3 border-b border-[#F5F4EF]">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                <div>
                  <h3 className="text-base font-serif font-bold text-[#4A4A35]">Lista de Pendências & Contas a Pagar</h3>
                  <p className="text-xs text-[#8C8A7B]">Consolidado de lançamentos a liquidar em múltiplos meses</p>
                </div>
              </div>
            </div>

            {/* Range choice filters */}
            <div className="flex flex-col gap-4 bg-[#F9F8F4] p-4 rounded-2xl border border-[#EBE9E0] mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-black uppercase text-[#5A5A40] flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" />
                  Visualizar pendências por:
                </span>
                <div className="flex bg-[#EBE9E0] p-1 rounded-xl gap-1 self-start sm:self-auto">
                  <button
                    onClick={() => {
                      if (pendingFilter === 'custom') setPendingFilter('30');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${pendingFilter !== 'custom' ? 'bg-white text-[#5F5E46] shadow-3xs' : 'text-[#8C8A7B] hover:text-[#5F5E46]'}`}
                  >
                    Próximos Dias
                  </button>
                  <button
                    onClick={() => setPendingFilter('custom')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${pendingFilter === 'custom' ? 'bg-white text-[#5F5E46] shadow-3xs' : 'text-[#8C8A7B] hover:text-[#5F5E46]'}`}
                  >
                    Período de Datas
                  </button>
                </div>
              </div>

              {pendingFilter !== 'custom' ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { label: 'Próximos 7 Dias', value: '7' },
                    { label: 'Próximos 15 Dias', value: '15' },
                    { label: 'Próximos 30 Dias', value: '30' },
                    { label: 'Próximos 45 Dias', value: '45' },
                    { label: 'Próximos 60 Dias', value: '60' },
                    { label: 'Todas as Pendências', value: 'all' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPendingFilter(opt.value)}
                      className={`text-[11px] px-3 py-2 rounded-xl font-bold border transition-all ${
                        pendingFilter === opt.value
                          ? 'bg-[#5A5A40] text-white border-transparent shadow-xs'
                          : 'bg-white border-[#D9D7CE] text-[#8C8A7B] hover:border-[#5A5A40] hover:text-[#5A5A40]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold text-[#8C8A7B] uppercase mb-1">Deste Dia (Início)</label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full text-xs bg-white border border-[#D9D7CE] rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5A5A40] font-mono shadow-3xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8C8A7B] uppercase mb-1">Até Este Dia (Fim)</label>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="w-full text-xs bg-white border border-[#D9D7CE] rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#5A5A40] font-mono shadow-3xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-1">
              {filteredPendingBills.map((t, idx) => {
                const daysLabel = t.daysRemaining < 0 
                  ? `Vencida há ${Math.abs(t.daysRemaining)} ${Math.abs(t.daysRemaining) === 1 ? 'dia' : 'dias'}` 
                  : t.daysRemaining === 0 
                    ? 'Vence hoje' 
                    : `Vence em ${t.daysRemaining} ${t.daysRemaining === 1 ? 'dia' : 'dias'}`;

                return (
                  <div 
                    key={idx} 
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      t.overdue 
                        ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-100/50 shadow-3xs' 
                        : 'bg-white border-[#F5F4EF] hover:bg-[#F9F8F4]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* VENCIMENTO BADGE */}
                      <div className={`px-3 py-1.5 rounded-xl text-center font-black text-xs border min-w-[75px] ${
                        t.overdue 
                          ? 'bg-rose-100 border-rose-300 text-rose-800' 
                          : 'bg-[#F2EFE8] border-[#D9D7CE] text-[#5A5A40]'
                      }`}>
                        <span className="text-[8px] uppercase block mb-0.5 opacity-75">VENC</span>
                        <span className="text-sm font-mono font-bold leading-none block">{t.dueDate}</span>
                        <span className="text-[9px] font-bold block uppercase tracking-tight text-slate-600 mt-1">{t.month.slice(0, 3)}</span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800 text-sm">{t.description}</span>
                          {t.overdue && (
                            <span className="bg-rose-100 text-rose-800 font-extrabold text-[8px] uppercase px-1.5 py-0.5 rounded border border-rose-200 flex items-center gap-0.5">
                              <AlertCircle className="w-2.5 h-2.5" />
                              <span>Atrasado!</span>
                            </span>
                          )}
                          {!t.overdue && t.daysRemaining <= 7 && (
                            <span className="bg-amber-100 text-[#855B14] font-black text-[8px] uppercase px-1.5 py-0.5 rounded border border-amber-200">
                              Próximo
                            </span>
                          )}
                          {t.recurring && (
                            <span className="bg-[#7A8F7A]/15 text-[#526352] font-black text-[8px] uppercase px-1.5 py-0.5 rounded border border-[#7A8F7A]/25">
                              Recorrente
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 font-semibold block mt-1">
                          {t.category} • Responsável: <span className="underline">{t.assignee}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mt-2.5 sm:mt-0 justify-between sm:justify-end border-t sm:border-t-0 border-[#F5F4EF] pt-2.5 sm:pt-0">
                      <div className="text-left sm:text-right sm:pr-2">
                        <span className={`text-[10px] block font-bold font-sans ${t.overdue ? 'text-rose-700' : 'text-[#8C8A7B]'}`}>
                          {daysLabel}
                        </span>
                        <span className="text-sm font-black font-mono text-slate-900 block mt-0.5">
                          {formatMoney(t.amount)}
                        </span>
                      </div>
                      <button
                        onClick={() => onToggleStatus(t.id)}
                        className={`text-[10px] uppercase font-black px-3.5 py-2 rounded-xl border transition-all ${
                          t.status === 'Realizado'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-[#5A5A40] text-white border-transparent hover:bg-[#4A4A33] shadow-3xs'
                        }`}
                      >
                        Pagar
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredPendingBills.length === 0 && (
                <div className="py-12 text-center text-xs italic text-[#8C8A7B] bg-[#F9F8F4]/30 border border-dashed border-[#EBE9E0] rounded-2xl">
                  Nenhuma conta pendente para o intervalo / período de datas selecionado.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'proporcional' && (
        <div className="space-y-6">
          {/* Detailed Family Equalizer Split Panel (View 10) */}
          <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-4 border-b border-[#F5F4EF]">
              <div className="p-2.5 bg-[#5A5A40]/10 rounded-2xl">
                <Scale className="w-5 h-5 text-[#5A5A40]" />
              </div>
              <div>
                <span className="bg-[#7A8F7A]/15 text-[#526352] text-[9.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Análise de Divisão Justa</span>
                <h3 className="text-lg font-serif font-bold text-[#4A4A35] mt-0.5">Metodologia Proporcional de Acerto</h3>
                <p className="text-xs text-[#8C8A7B]">Cálculo automático de custos e despesas rateados proporcionalmente aos rendimentos reais relatados.</p>
              </div>
            </div>

            {/* Income capacity comparison without custom sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Partner A Proportional share */}
              <div className="p-5 rounded-2xl bg-[#F9F8F4] border border-[#EBE9E0] space-y-3">
                <div className="flex items-center justify-between font-bold text-xs text-[#5A5A40]">
                  <span className="uppercase tracking-wider">Capacidade {fairProportionAnalysis.memberA}</span>
                  <span className="text-sm font-black font-mono px-2 py-0.5 bg-white border border-[#EBE9E0] rounded text-slate-800">
                    {Math.round(fairProportionAnalysis.ratioA_Ideal)}%
                  </span>
                </div>
                
                <div className="w-full bg-[#EBE9E0] rounded-full h-2.5 overflow-hidden">
                  <div className="bg-[#5A5A40] h-full rounded-full" style={{ width: `${fairProportionAnalysis.ratioA_Ideal}%` }}></div>
                </div>

                <div className="flex justify-between items-center text-[11px] pt-1">
                  <span className="text-slate-500 font-medium">Renda Mapeada:</span>
                  <span className="font-extrabold text-slate-800 font-mono">{formatMoney(fairProportionAnalysis.incA)}</span>
                </div>
              </div>

              {/* Partner B Proportional share */}
              <div className="p-5 rounded-2xl bg-[#F9F8F4] border border-[#EBE9E0] space-y-3">
                <div className="flex items-center justify-between font-bold text-xs text-[#5A5A40]">
                  <span className="uppercase tracking-wider">Capacidade {fairProportionAnalysis.memberB}</span>
                  <span className="text-sm font-black font-mono px-2 py-0.5 bg-white border border-[#EBE9E0] rounded text-slate-800">
                    {Math.round(fairProportionAnalysis.ratioB_Ideal)}%
                  </span>
                </div>
                
                <div className="w-full bg-[#EBE9E0] rounded-full h-2.5 overflow-hidden">
                  <div className="bg-[#7A8F7A] h-full rounded-full" style={{ width: `${fairProportionAnalysis.ratioB_Ideal}%` }}></div>
                </div>

                <div className="flex justify-between items-center text-[11px] pt-1">
                  <span className="text-slate-500 font-medium">Renda Mapeada:</span>
                  <span className="font-extrabold text-slate-800 font-mono">{formatMoney(fairProportionAnalysis.incB)}</span>
                </div>
              </div>

            </div>

            {/* General dynamic comparison table */}
            <div className="pt-4 border-t border-[#F5F4EF] space-y-6">
              <div>
                <span className="text-xs font-black uppercase text-[#8C8A7B] tracking-wider block mb-3">
                  Comparativo de Participação Financeira ({selectedMonth})
                </span>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-[#EBE9E0] rounded-xl overflow-hidden">
                    <thead className="bg-[#F2EFE8] text-[#5A5A40] uppercase font-bold text-[10px]">
                      <tr>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Responsável</th>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Renda declarada</th>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Percentual Justo</th>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Quanto Deveria Pagar</th>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Quanto Paga Efetivamente</th>
                        <th className="px-4 py-3 border-b border-[#EBE9E0]">Diferença</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F4EF]">
                      <tr>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{fairProportionAnalysis.memberA}</td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">{formatMoney(fairProportionAnalysis.incA)}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-700">{Math.round(fairProportionAnalysis.ratioA_Ideal)}%</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800 font-mono text-indigo-900 bg-indigo-50/10">
                          {formatMoney(fairProportionAnalysis.fairShareA)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-700">{formatMoney(fairProportionAnalysis.actualPaidA)}</td>
                        <td className={`px-4 py-3.5 font-mono font-bold ${fairProportionAnalysis.diffA >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {fairProportionAnalysis.diffA >= 0 ? '+' : ''}{formatMoney(fairProportionAnalysis.diffA)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3.5 font-bold text-slate-800">{fairProportionAnalysis.memberB}</td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">{formatMoney(fairProportionAnalysis.incB)}</td>
                        <td className="px-4 py-3.5 font-bold text-slate-700">{Math.round(fairProportionAnalysis.ratioB_Ideal)}%</td>
                        <td className="px-4 py-3.5 font-bold text-slate-800 font-mono text-indigo-900 bg-indigo-50/10">
                          {formatMoney(fairProportionAnalysis.fairShareB)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-700">{formatMoney(fairProportionAnalysis.actualPaidB)}</td>
                        <td className={`px-4 py-3.5 font-mono font-bold ${fairProportionAnalysis.diffB >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {fairProportionAnalysis.diffB >= 0 ? '+' : ''}{formatMoney(fairProportionAnalysis.diffB)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-[10px] text-slate-500 mt-2.5 font-medium leading-relaxed bg-[#F9F8F4] p-3 rounded-lg border border-[#EBE9E0]">
                  <strong>Metodologia:</strong> A despesa total combinada do mês é de <strong>{formatMoney(fairProportionAnalysis.totalExpensesFamiliar)}</strong> (unindo contas individuais de cada parceiro mais contas conjuntas). O valor de <em>"Quanto Deveria Pagar"</em> divide esse montante de acordo com o peso salarial de cada um. O valor <em>"Quanto Paga Efetivamente"</em> soma as contas registradas em nome do titular e metade (50%) das contas conjuntas sob responsabilidade mútua de Ambos.
                </div>
              </div>

              {/* Suggestions / Reconciliation messages based on proportionality */}
              {fairProportionAnalysis.isUnderBalanced ? (
                <div className="bg-emerald-50 text-emerald-900 p-5 rounded-2xl border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span className="font-extrabold text-sm uppercase">Acordo Equilibrado</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    A proporção com base no quanto cada um ganha está perfeitamente equilibrada em relação às despesas pagas. <strong>Nenhum ajuste financeiro ou transferência adicional é necessário</strong> entre o casal este mês. Parabéns pela harmonia do fluxo de caixa!
                  </p>
                </div>
              ) : (
                <div className="bg-amber-50 text-amber-900 p-5 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-amber-700" />
                    <span className="font-extrabold text-sm uppercase">Reajuste de Compensação Proporcional</span>
                  </div>
                  
                  <p className="text-xs leading-relaxed">
                    Detectamos uma desproporcionalidade entre a capacidade financeira e as despesas efetivamente pagas por cada membro. Para honrar a proporção ideal baseada nos proventos de cada um:
                  </p>

                  <div className="p-4 bg-white rounded-xl border border-amber-300">
                    <div className="text-xs font-semibold text-slate-500">Valor de Transferência Sugerido:</div>
                    <div className="text-2xl font-mono font-extrabold text-amber-900 mt-1">
                      {formatMoney(fairProportionAnalysis.transferAmount)}
                    </div>
                    
                    <div className="text-xs text-slate-700 mt-2 font-medium">
                      👉 <strong>{fairProportionAnalysis.payer}</strong> deve repassar este valor para <strong>{fairProportionAnalysis.receiver}</strong> para equilibrar as participações.
                    </div>
                  </div>

                  <p className="text-[10px] text-amber-800 leading-normal">
                    Este acerto resolve os gastos extras assumidos por um dos parceiros durante o mês de {selectedMonth}, mantendo o orçamento da família justo e compatível com as receitas de cada participante.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
