import React, { useState, useMemo } from 'react';
import { Transaction, Category, AssigneeType, TransactionType, TransactionStatus, ModuleSettings, RecurringUpdateScope } from '../types';
import { formatMoney, formatNumberBr, getRelatedRecurringTransactions as findRelatedRecurringTransactions, getFutureRelatedRecurringTransactions } from '../utils';
import { MONTHS, DEFAULT_MODULE_SETTINGS } from '../mockData';
import { Plus, Search, Edit2, Trash2, CheckCircle, Circle, Save, X, Sparkles, RefreshCw, AlertCircle, Copy, Check, Filter, ChevronDown, ChevronUp, ChevronRight, FileSpreadsheet, Calendar } from 'lucide-react';
import FinancialCalendar from './FinancialCalendar';
import { exportCompleteDatabaseToExcel } from '../excelExport';

const isMealBenefitEligible = (
  subCategoryName?: string, 
  categoryName?: string, 
  description?: string
): boolean => {
  const sub = (subCategoryName || '').trim().toLowerCase();
  const cat = (categoryName || '').trim().toLowerCase();
  const desc = (description || '').trim().toLowerCase();

  // 1. Subcategorias essenciais / alimentícias para método de pagamento (Débito, VR, VA)
  const isEligibleSub = (
    sub.includes('mercado') ||
    sub.includes('supermercado') ||
    sub.includes('minimercado') ||
    sub.includes('mercearia') ||
    sub.includes('açougue') ||
    sub.includes('acougue') ||
    sub.includes('hortifrutti') ||
    sub.includes('hortifruti') ||
    sub.includes('horti-frutti') ||
    sub.includes('horti-fruti') ||
    sub.includes('horti') ||
    sub.includes('sacolão') ||
    sub.includes('sacolao') ||
    sub.includes('carnes') ||
    sub.includes('carne') ||
    sub.includes('feira') ||
    sub.includes('frutas') ||
    sub.includes('verduras') ||
    sub.includes('legumes')
  );

  if (isEligibleSub) return true;

  // 2. Categoria "Casa", "Habitação" ou "Alimentação" vinculada a essas compras
  if (cat.includes('casa') || cat.includes('alimenta') || cat.includes('habita')) {
    if (
      sub.includes('açougue') || sub.includes('acougue') ||
      sub.includes('horti') ||
      sub.includes('mercado') ||
      desc.includes('açougue') || desc.includes('acougue') ||
      desc.includes('hortifrutti') || desc.includes('hortifruti') ||
      desc.includes('mercado')
    ) {
      return true;
    }
  }

  return false;
};

interface AccountPlannerProps {
  selectedMonth: string;
  selectedYear?: number;
  transactions: Transaction[];
  categories: Category[];
  assignees: string[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'month'>) => void;
  onUpdateTransaction: (id: string, updated: Partial<Transaction>, updateScope?: RecurringUpdateScope) => void;
  onDeleteTransaction: (id: string | string[]) => void;
  onToggleStatus: (id: string) => void;
  onCascadeChange: (description: string, amount: number) => void;
  onCloneFromMonth: (fromMonth: string) => void;
  onPropagateToAllMonths: () => void;
  onClearMonthTransactions: (month: string) => void;
  onAddCategory?: (cat: Omit<Category, 'id'>) => void;
  moduleSettings?: ModuleSettings;
}

export default function AccountPlanner({
  selectedMonth,
  selectedYear = 2026,
  transactions,
  categories,
  assignees,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onToggleStatus,
  onCascadeChange,
  onCloneFromMonth,
  onPropagateToAllMonths,
  onClearMonthTransactions,
  onAddCategory,
  moduleSettings = DEFAULT_MODULE_SETTINGS,
}: AccountPlannerProps) {

  // Current selected month transactions
  const monthTxs = useMemo(() => {
    return transactions.filter(t => t.month === selectedMonth && (t.year || 2026) === selectedYear);
  }, [transactions, selectedMonth, selectedYear]);

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategories, setFilterCategories] = useState<string[]>([]);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const categoryDropdownRef = React.useRef<HTMLDivElement>(null);
  const [filterSubCategories, setFilterSubCategories] = useState<string[]>([]);
  const [isSubCategoryDropdownOpen, setIsSubCategoryDropdownOpen] = useState(false);
  const subCategoryDropdownRef = React.useRef<HTMLDivElement>(null);
  const [filterAssignee, setFilterAssignee] = useState('Todos');
  const [filterStatuses, setFilterStatuses] = useState<string[]>([]);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const statusDropdownRef = React.useRef<HTMLDivElement>(null);
  const [filterType, setFilterType] = useState('Todos');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');
  const [showConsolidatedTables, setShowConsolidatedTables] = useState(true);
  const [showReceitasTable, setShowReceitasTable] = useState(true);
  const [showPayerTable, setShowPayerTable] = useState(true);
  // Estados de expansão individual para quadros consolidados (iniciam recolhidos/fechados por padrão)
  const [expandedPayerCards, setExpandedPayerCards] = useState<Record<string, boolean>>({});
  const [expandedReceitaCards, setExpandedReceitaCards] = useState<Record<string, boolean>>({});

  // Resetar expansão ao alternar de mês ou ano para garantir carregamento sempre colapsado
  React.useEffect(() => {
    setExpandedPayerCards({});
    setExpandedReceitaCards({});
  }, [selectedMonth, selectedYear]);

  // Group collapsing state when no filter is applied
  const [collapsedGroups, setCollapsedGroups] = useState<{ [key: string]: boolean }>({
    overdue: false,
    realized: false,
    planned: false,
  });

  // View Mode: Table or Integrated Calendar
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');

  const hasNoFilter = useMemo(() => {
    return filterCategories.length === 0 &&
           filterSubCategories.length === 0 &&
           filterAssignee === 'Todos' &&
           filterStatuses.length === 0 &&
           filterType === 'Todos' &&
           searchTerm.trim() === '' &&
           filterMinAmount === '' &&
           filterMaxAmount === '';
  }, [filterCategories, filterSubCategories, filterAssignee, filterStatuses, filterType, searchTerm, filterMinAmount, filterMaxAmount]);

  // All available unique category names (deduplicated case-insensitively)
  const allCategoryNames = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach(c => {
      const trimmed = (c.name || '').trim();
      if (trimmed) map.set(trimmed.toLowerCase(), trimmed);
    });
    monthTxs.forEach(t => {
      const trimmed = (t.category || '').trim();
      if (trimmed && !map.has(trimmed.toLowerCase())) {
        map.set(trimmed.toLowerCase(), trimmed);
      }
    });
    const hasUncategorized = monthTxs.some(t => !t.category || !t.category.trim());
    if (hasUncategorized) {
      map.set('__sem_categoria__', 'Sem categoria');
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
  }, [categories, monthTxs]);

  const areAllCategoriesSelected = allCategoryNames.length > 0 && filterCategories.length >= allCategoryNames.length;

  // Dynamic set of available subcategories based on category filter
  const availableSubCategoriesForFilter = useMemo(() => {
    const subs = new Set<string>();
    
    if (filterCategories.length > 0) {
      const normFilters = filterCategories.map(c => c.trim().toLowerCase());
      categories.forEach(c => {
        if (normFilters.includes((c.name || '').trim().toLowerCase()) && c.subcategories) {
          c.subcategories.forEach(s => {
            const trimmed = (s.name || '').trim();
            if (trimmed) subs.add(trimmed);
          });
        }
      });
      monthTxs.forEach(t => {
        if (normFilters.includes((t.category || '').trim().toLowerCase()) && t.subCategory) {
          const trimmed = t.subCategory.trim();
          if (trimmed) subs.add(trimmed);
        }
      });
    } else {
      categories.forEach(c => {
        if (c.subcategories) {
          c.subcategories.forEach(s => {
            const trimmed = (s.name || '').trim();
            if (trimmed) subs.add(trimmed);
          });
        }
      });
      monthTxs.forEach(t => {
        if (t.subCategory) {
          const trimmed = t.subCategory.trim();
          if (trimmed) subs.add(trimmed);
        }
      });
    }
    
    return Array.from(subs).sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
  }, [categories, monthTxs, filterCategories]);

  // All available subcategory options including 'Sem subcategoria'
  const allSubCategoryOptions = useMemo(() => {
    return ['Sem subcategoria', ...availableSubCategoriesForFilter];
  }, [availableSubCategoriesForFilter]);

  const areAllSubCategoriesSelected = allSubCategoryOptions.length > 0 && filterSubCategories.length >= allSubCategoryOptions.length;

  // Prune Subcategory Filter if category filter removes them
  React.useEffect(() => {
    setFilterSubCategories(prev => {
      if (prev.length === 0) return prev;
      const valid = prev.filter(sub => allSubCategoryOptions.some(opt => opt.trim().toLowerCase() === sub.trim().toLowerCase()));
      return valid.length === prev.length ? prev : valid;
    });
  }, [allSubCategoryOptions]);

  // Click outside filter custom dropdowns listener
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      const path = (event as any).composedPath ? (event as any).composedPath() : [];

      const isInsideCategory = Boolean(
        categoryDropdownRef.current && (categoryDropdownRef.current.contains(target) || path.includes(categoryDropdownRef.current))
      );
      if (!isInsideCategory) {
        setIsCategoryDropdownOpen(false);
      }

      const isInsideSubCategory = Boolean(
        subCategoryDropdownRef.current && (subCategoryDropdownRef.current.contains(target) || path.includes(subCategoryDropdownRef.current))
      );
      if (!isInsideSubCategory) {
        setIsSubCategoryDropdownOpen(false);
      }

      const isInsideStatus = Boolean(
        statusDropdownRef.current && (statusDropdownRef.current.contains(target) || path.includes(statusDropdownRef.current))
      );
      if (!isInsideStatus) {
        setIsStatusDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Excel Export dialog
  const [showExportDialog, setShowExportDialog] = useState(false);

  const getInitialStartDate = (month: string, year: number) => {
    const mIdx = MONTHS.indexOf(month);
    const now = new Date();
    if (mIdx === now.getMonth() && year === now.getFullYear()) {
      return now.toISOString().split('T')[0];
    }
    const safeMonthIdx = mIdx >= 0 ? mIdx : 0;
    const mStr = String(safeMonthIdx + 1).padStart(2, '0');
    return `${year}-${mStr}-01`;
  };

  // Add Item States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTx, setNewTx] = useState({
    type: 'despesa' as TransactionType,
    description: '',
    category: 'Alimentação',
    subCategory: '',
    amount: '',
    dueDate: '10',
    assignee: (assignees && assignees.length > 0 ? assignees[0] : 'Conjunto') as AssigneeType,
    status: 'Planejado' as TransactionStatus,
    recurring: true,
    recurrenceType: 'mensal' as 'semanal' | 'mensal' | 'anual',
    year: String(selectedYear),
    installmentsCount: '',
    mealBenefitType: 'Débito' as 'Débito' | 'VR' | 'VA' | 'Nenhum',
    weeklyDay: 'Segunda' as 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo',
    recurrenceStartDate: getInitialStartDate(selectedMonth, selectedYear),
  });

  React.useEffect(() => {
    setNewTx(prev => ({ 
      ...prev, 
      year: String(selectedYear),
      recurrenceStartDate: getInitialStartDate(selectedMonth, selectedYear),
    }));
  }, [selectedYear, selectedMonth]);

  // Edit in Place State
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Transaction & { isPostponed?: boolean; postponedDay?: string; postponedMonth?: string; postponedYear?: number }>>({});

  // Multi-Selection State
  const [selectedTxIds, setSelectedTxIds] = useState<string[]>([]);

  // Expanded states for Receitas categories inside consolidator
  const [expandedReceitas, setExpandedReceitas] = useState<Record<string, boolean>>({});

  const toggleReceitaExpanded = (category: string) => {
    setExpandedReceitas(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // Custom Confirmation Dialog state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const askConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmModal(null);
      }
    });
  };

  // State for deleting recurring/installment transactions
  const [deleteRecurringModal, setDeleteRecurringModal] = useState<{
    isOpen: boolean;
    tx: Transaction | null;
  }>({
    isOpen: false,
    tx: null,
  });

  // State for updating amount on recurring/installment transactions
  const [updateRecurringAmountModal, setUpdateRecurringAmountModal] = useState<{
    isOpen: boolean;
    tx: Transaction | null;
    updatedFields: Partial<Transaction> | null;
    newAmount: number;
  }>({
    isOpen: false,
    tx: null,
    updatedFields: null,
    newAmount: 0,
  });

  const getRelatedRecurringTransactions = (t: Transaction): Transaction[] => {
    return findRelatedRecurringTransactions(t, transactions);
  };

  // Clear selection on filter or state changes
  React.useEffect(() => {
    setSelectedTxIds([]);
  }, [selectedMonth, filterCategories, filterSubCategories, filterAssignee, filterStatuses, filterType, searchTerm, filterMinAmount, filterMaxAmount]);

  const handleToggleSelectAll = () => {
    if (selectedTxIds.length === filteredTxs.length) {
      setSelectedTxIds([]);
    } else {
      setSelectedTxIds(filteredTxs.map(t => t.id));
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedTxIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedTxIds.length === 0) return;
    askConfirmation(
      "Excluir Selecionados",
      `Deseja realmente excluir as ${selectedTxIds.length} transações selecionadas de forma irreversível?`,
      () => {
        selectedTxIds.forEach(id => onDeleteTransaction(id));
        setSelectedTxIds([]);
      }
    );
  };

  const handleBulkStatusChange = (status: TransactionStatus) => {
    if (selectedTxIds.length === 0) return;
    selectedTxIds.forEach(id => onUpdateTransaction(id, { status }));
    setSelectedTxIds([]);
  };

  const handleBulkCategoryChange = (category: string) => {
    if (selectedTxIds.length === 0 || !category) return;
    selectedTxIds.forEach(id => onUpdateTransaction(id, { category }));
    setSelectedTxIds([]);
  };

  const handleBulkAssigneeChange = (assignee: string) => {
    if (selectedTxIds.length === 0 || !assignee) return;
    selectedTxIds.forEach(id => onUpdateTransaction(id, { assignee }));
    setSelectedTxIds([]);
  };

  // Filter categories by type
  const availableCategories = useMemo(() => {
    return categories.filter(c => c.type === newTx.type);
  }, [categories, newTx.type]);

  // Helper to determine if a transaction is overdue
  const isOverdue = (t: Transaction, defaultYear: number): boolean => {
    if (t.status === 'Realizado') return false;

    const MONTH_INDEX_MAP: { [key: string]: number } = {
      'Janeiro': 0, 'Fevereiro': 1, 'Março': 2, 'Abril': 3, 'Maio': 4, 'Junho': 5,
      'Julho': 6, 'Agosto': 7, 'Setembro': 8, 'Outubro': 9, 'Novembro': 10, 'Dezembro': 11
    };

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();
    const currentDay = now.getDate();

    const tYear = t.year || defaultYear;
    const tMonthIdx = MONTH_INDEX_MAP[t.month];
    if (tMonthIdx === undefined) return false;
    const tDay = parseInt(t.dueDate) || 1;

    if (tYear < currentYear) {
      return true;
    } else if (tYear > currentYear) {
      return false;
    }

    if (tMonthIdx < currentMonthIdx) {
      return true;
    } else if (tMonthIdx > currentMonthIdx) {
      return false;
    }

    return tDay < currentDay;
  };

  // Apply filters to table
  const filteredTxs = useMemo(() => {
    return monthTxs.filter(t => {
      if (filterCategories.length > 0) {
        const rawCat = (t.category || '').trim();
        const tCat = rawCat.toLowerCase();
        const matchesCat = filterCategories.some(fc => {
          const fcNorm = fc.trim().toLowerCase();
          if (fcNorm === 'sem categoria' || fc === '__sem_categoria__') {
            return !rawCat;
          }
          return fcNorm === tCat;
        });
        if (!matchesCat) return false;
      }
      if (filterSubCategories.length > 0) {
        const sub = (t.subCategory || 'Sem subcategoria').trim().toLowerCase();
        const matchesSub = filterSubCategories.some(fs => fs.trim().toLowerCase() === sub);
        if (!matchesSub) return false;
      }
      if (filterAssignee !== 'Todos' && t.assignee !== filterAssignee) return false;
      
      // Status filter with multi-select support (supporting 'Planejado', 'Realizado', and 'Atrasado')
      if (filterStatuses.length > 0) {
        const matchesStatus = filterStatuses.some(status => {
          if (status === 'Atrasado') {
            return isOverdue(t, selectedYear);
          } else {
            return t.status === status;
          }
        });
        if (!matchesStatus) return false;
      }

      if (filterType !== 'Todos' && t.type !== filterType) return false;
      
      // Value Range Filter
      if (filterMinAmount !== '') {
        const minVal = parseFloat(filterMinAmount);
        if (!isNaN(minVal) && t.amount < minVal) return false;
      }
      if (filterMaxAmount !== '') {
        const maxVal = parseFloat(filterMaxAmount);
        if (!isNaN(maxVal) && t.amount > maxVal) return false;
      }

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return t.description.toLowerCase().includes(term) || t.category.toLowerCase().includes(term) || (t.subCategory && t.subCategory.toLowerCase().includes(term));
      }
      return true;
    }).sort((a, b) => parseInt(a.dueDate) - parseInt(b.dueDate));
  }, [monthTxs, filterCategories, filterSubCategories, filterAssignee, filterStatuses, filterType, filterMinAmount, filterMaxAmount, searchTerm, selectedYear]);

  // Summary for the active filter selection
  const filterSummary = useMemo(() => {
    const r = filteredTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const dEf = filteredTxs.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
    const dPl = filteredTxs.filter(t => t.type === 'despesa' && t.status === 'Planejado').reduce((sum, t) => sum + t.amount, 0);
    const dTot = dEf + dPl;
    return {
      receitas: r,
      despesasEfetuadas: dEf,
      despesasPlanejadas: dPl,
      despesasTotal: dTot,
      saldo: r - dTot
    };
  }, [filteredTxs]);

  // Statistics for this month's planning sheet
  const summary = useMemo(() => {
    const plannedIncome = monthTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const realizedIncome = monthTxs.filter(t => t.type === 'receita' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
    
    const plannedExpense = monthTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
    const realizedExpense = monthTxs.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);

    return {
      plannedIncome,
      realizedIncome,
      plannedExpense,
      realizedExpense,
      differencePlanned: plannedIncome - plannedExpense,
      differenceRealized: realizedIncome - realizedExpense
    };
  }, [monthTxs]);

  // Agrupamento executivo por categoria e responsável para Receitas e Despesas
  const groupSummary = useMemo(() => {
    const receitasGroup: { [key: string]: { category: string; assignee: string; planned: number; realized: number } } = {};
    const despesasGroup: { [key: string]: { category: string; assignee: string; planned: number; realized: number } } = {};

    monthTxs.forEach(t => {
      const key = `${t.category}__${t.assignee}`;
      const group = t.type === 'receita' ? receitasGroup : despesasGroup;
      if (!group[key]) {
        group[key] = {
          category: t.category,
          assignee: t.assignee,
          planned: 0,
          realized: 0,
        };
      }
      group[key].planned += t.amount;
      if (t.status === 'Realizado') {
        group[key].realized += t.amount;
      }
    });

    const sortReceitasByPayer = (a: any, b: any) => {
      const assigneeCompare = a.assignee.localeCompare(b.assignee, 'pt-BR');
      if (assigneeCompare !== 0) return assigneeCompare;
      return a.category.localeCompare(b.category, 'pt-BR');
    };

    const sortDespesasByPayer = (a: any, b: any) => {
      const assigneeCompare = a.assignee.localeCompare(b.assignee, 'pt-BR');
      if (assigneeCompare !== 0) return assigneeCompare;
      return a.category.localeCompare(b.category, 'pt-BR');
    };

    return {
      receitas: Object.values(receitasGroup).sort(sortReceitasByPayer),
      despesas: Object.values(despesasGroup).sort(sortDespesasByPayer),
    };
  }, [monthTxs]);

  // Consolidação detalhada de receitas por categoria, responsável e lançamentos individuais
  const receitasConsolidadas = useMemo(() => {
    interface ReceitaConsolidadeAssignee {
      assignee: string;
      planned: number;
      realized: number;
      pending: number;
      transactions: Transaction[];
    }

    interface ReceitaConsolidada {
      category: string;
      planned: number;
      realized: number;
      pending: number;
      byAssignee: {
        [assignee: string]: ReceitaConsolidadeAssignee;
      };
    }

    const group: { [category: string]: ReceitaConsolidada } = {};

    monthTxs
      .filter(t => t.type === 'receita')
      .forEach(t => {
        if (!group[t.category]) {
          group[t.category] = {
            category: t.category,
            planned: 0,
            realized: 0,
            pending: 0,
            byAssignee: {},
          };
        }

        const cat = group[t.category];
        cat.planned += t.amount;
        if (t.status === 'Realizado') {
          cat.realized += t.amount;
        }

        if (!cat.byAssignee[t.assignee]) {
          cat.byAssignee[t.assignee] = {
            assignee: t.assignee,
            planned: 0,
            realized: 0,
            pending: 0,
            transactions: [],
          };
        }

        const ass = cat.byAssignee[t.assignee];
        ass.planned += t.amount;
        if (t.status === 'Realizado') {
          ass.realized += t.amount;
        }
        ass.transactions.push(t);
      });

    const list = Object.values(group).map(c => {
      c.pending = Math.max(0, c.planned - c.realized);
      Object.keys(c.byAssignee).forEach(k => {
        const a = c.byAssignee[k];
        a.pending = Math.max(0, a.planned - a.realized);
        a.transactions.sort((x, y) => {
          const dy = parseInt(x.dueDate) || 0;
          const dyY = parseInt(y.dueDate) || 0;
          return dy - dyY;
        });
      });
      return c;
    });

    return list.sort((a, b) => a.category.localeCompare(b.category, 'pt-BR'));
  }, [monthTxs]);

  // Agrupar despesas por pagador/responsável para cálculo de sub-totais
  const despesasByPayer = useMemo(() => {
    const grouped: { [assignee: string]: { category: string; assignee: string; planned: number; realized: number }[] } = {};
    groupSummary.despesas.forEach(item => {
      if (!grouped[item.assignee]) {
        grouped[item.assignee] = [];
      }
      grouped[item.assignee].push(item);
    });
    return grouped;
  }, [groupSummary.despesas]);

  // Agrupar receitas por pagador/quem recebe para cálculo de sub-totais
  const receitasByPayer = useMemo(() => {
    const grouped: { [assignee: string]: { category: string; assignee: string; planned: number; realized: number }[] } = {};
    groupSummary.receitas.forEach(item => {
      if (!grouped[item.assignee]) {
        grouped[item.assignee] = [];
      }
      grouped[item.assignee].push(item);
    });
    return grouped;
  }, [groupSummary.receitas]);

  // Helpers for Excel Exporting (CSV with Portuguese format: semi-colon separator, BOM, and comma decimals)
  const downloadBlob = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportMonth = () => {
    let csv = '\uFEFF'; // UTF-8 BOM

    // 1. Resumo do Mês
    csv += `"RESUMO FINANCEIRO - ${selectedMonth.toUpperCase()} DE ${selectedYear}"\n`;
    csv += `\n`;
    csv += `"Métrica";"Valor"\n`;
    csv += `"Receita Prevista Total";"${formatNumberBr(summary.plannedIncome)}"\n`;
    csv += `"Receita Realizada Total";"${formatNumberBr(summary.realizedIncome)}"\n`;
    csv += `"Despesa Prevista Total";"${formatNumberBr(summary.plannedExpense)}"\n`;
    csv += `"Despesa Realizada Total";"${formatNumberBr(summary.realizedExpense)}"\n`;
    csv += `"Saldo Planejado";"${formatNumberBr(summary.differencePlanned)}"\n`;
    csv += `"Saldo Executado (Realizado)";"${formatNumberBr(summary.differenceRealized)}"\n`;
    csv += `\n\n`;

    // 2. Contas consolidadas - Receitas
    csv += `"CONSOLIDAÇÃO DE RECEITAS POR CATEGORIA"\n`;
    csv += `"Categoria";"Quem Recebe";"Planejado";"Realizado";"Pendente"\n`;
    receitasConsolidadas.forEach(cat => {
      Object.values(cat.byAssignee).forEach((ass: any) => {
        csv += `"${cat.category.replace(/"/g, '""')}";"${ass.assignee.replace(/"/g, '""')}";"${formatNumberBr(ass.planned)}";"${formatNumberBr(ass.realized)}";"${formatNumberBr(ass.pending)}"\n`;
      });
    });

    csv += `\n\n`;

    // 3. Contas consolidadas - Despesas
    csv += `"CONSOLIDAÇÃO DE DESPESAS POR CATEGORIA"\n`;
    csv += `"Categoria";"Responsável";"Planejado";"Realizado";"Pendente"\n`;
    groupSummary.despesas.forEach(item => {
      const pending = Math.max(0, item.planned - item.realized);
      csv += `"${item.category.replace(/"/g, '""')}";"${item.assignee.replace(/"/g, '""')}";"${formatNumberBr(item.planned)}";"${formatNumberBr(item.realized)}";"${formatNumberBr(pending)}"\n`;
    });
    csv += `\n\n`;

    // 4. Lançamentos Detalhados
    csv += `"LANÇAMENTOS DETALHADOS - ${selectedMonth.toUpperCase()}"\n`;
    csv += `"Dia Vencimento";"Descrição";"Tipo";"Categoria";"Subcategoria";"Responsável";"Status";"Valor"\n`;
    
    const sortedTxs = [...monthTxs].sort((a, b) => (parseInt(a.dueDate) || 0) - (parseInt(b.dueDate) || 0));
    sortedTxs.forEach(tx => {
      const typeLabel = tx.type === 'receita' ? 'Receita' : 'Despesa';
      const subCatStr = tx.subCategory || '-';
      csv += `"${tx.dueDate}";"${tx.description.replace(/"/g, '""')}";"${typeLabel}";"${tx.category.replace(/"/g, '""')}";"${subCatStr.replace(/"/g, '""')}";"${tx.assignee.replace(/"/g, '""')}";"${tx.status}";"${formatNumberBr(tx.amount)}"\n`;
    });

    downloadBlob(csv, `Financas_Mensal_${selectedMonth}_${selectedYear}.csv`);
  };

  const handleExportYear = () => {
    let csv = '\uFEFF'; // UTF-8 BOM

    // 1. Resumo Anual consolidado por Mês
    csv += `"CONSOLIDAÇÃO ANUAL - ANO DE ${selectedYear}"\n`;
    csv += `\n`;
    csv += `"Mês";"Receita Planejada";"Receita Realizada";"Despesa Planejada";"Despesa Realizada";"Saldo Planejado";"Saldo Realizado"\n`;
    
    MONTHS.forEach(m => {
      const mTxs = transactions.filter(t => t.month === m);
      const plannedInc = mTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
      const realizedInc = mTxs.filter(t => t.type === 'receita' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
      const plannedExp = mTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
      const realizedExp = mTxs.filter(t => t.type === 'despesa' && t.status === 'Realizado').reduce((sum, t) => sum + t.amount, 0);
      
      csv += `"${m}";"${formatNumberBr(plannedInc)}";"${formatNumberBr(realizedInc)}";"${formatNumberBr(plannedExp)}";"${formatNumberBr(realizedExp)}";"${formatNumberBr(plannedInc - plannedExp)}";"${formatNumberBr(realizedInc - realizedExp)}"\n`;
    });
    csv += `\n\n`;

    // 2. Lançamentos Detalhados de todo o Ano
    csv += `"LANÇAMENTOS DETALHADOS ANUAIS - ${selectedYear}"\n`;
    csv += `"Mês";"Dia Vencimento";"Descrição";"Tipo";"Categoria";"Subcategoria";"Responsável";"Status";"Valor"\n`;
    
    const yearTxsSorted = [...transactions].sort((a, b) => {
      const mIdxA = MONTHS.indexOf(a.month);
      const mIdxB = MONTHS.indexOf(b.month);
      if (mIdxA !== mIdxB) return mIdxA - mIdxB;
      return (parseInt(a.dueDate) || 0) - (parseInt(b.dueDate) || 0);
    });

    yearTxsSorted.forEach(tx => {
      const typeLabel = tx.type === 'receita' ? 'Receita' : 'Despesa';
      const subCatStr = tx.subCategory || '-';
      csv += `"${tx.month}";"${tx.dueDate}";"${tx.description.replace(/"/g, '""')}";"${typeLabel}";"${tx.category.replace(/"/g, '""')}";"${subCatStr.replace(/"/g, '""')}";"${tx.assignee.replace(/"/g, '""')}";"${tx.status}";"${formatNumberBr(tx.amount)}"\n`;
    });

    downloadBlob(csv, `Financas_Anual_Completo_${selectedYear}.csv`);
  };

  // Form Submissions
  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.description || !newTx.amount || isNaN(parseFloat(newTx.amount)) || parseFloat(newTx.amount) <= 0) {
      alert("Preencha a descrição e digite um valor válido maior que zero.");
      return;
    }

    const isWeekly = newTx.recurring && newTx.recurrenceType === 'semanal';

    onAddTransaction({
      type: newTx.type,
      description: newTx.description,
      category: newTx.category,
      subCategory: newTx.subCategory || undefined,
      amount: parseFloat(newTx.amount),
      dueDate: isWeekly ? '01' : String(newTx.dueDate).padStart(2, '0'),
      assignee: newTx.assignee,
      status: newTx.status,
      recurring: newTx.recurring,
      recurrenceType: newTx.recurring ? newTx.recurrenceType : undefined,
      year: newTx.year ? parseInt(newTx.year) : selectedYear,
      installmentsCount: newTx.recurring && newTx.type === 'despesa' && newTx.installmentsCount ? parseInt(newTx.installmentsCount, 10) : undefined,
      mealBenefitType: (newTx.type === 'despesa' && isMealBenefitEligible(newTx.subCategory, newTx.category, newTx.description)) ? (newTx.mealBenefitType || 'Débito') : undefined,
      weeklyDay: isWeekly ? newTx.weeklyDay : undefined,
      recurrenceStartDate: isWeekly ? (newTx.recurrenceStartDate || getInitialStartDate(selectedMonth, selectedYear)) : undefined,
    });

    // Reset Form
    setNewTx({
      type: 'despesa',
      description: '',
      category: 'Alimentação',
      subCategory: '',
      amount: '',
      dueDate: '10',
      assignee: (assignees && assignees.length > 0 ? assignees[0] : 'Conjunto'),
      status: 'Planejado',
      recurring: true,
      recurrenceType: 'mensal',
      year: String(selectedYear),
      installmentsCount: '',
      mealBenefitType: 'Débito',
      weeklyDay: 'Segunda',
      recurrenceStartDate: getInitialStartDate(selectedMonth, selectedYear),
    });
    setShowAddForm(false);
  };

  // Inline editing handlers
  const handleStartEdit = (tx: Transaction) => {
    setEditId(tx.id);
    setEditForm({ 
      ...tx,
      amount: tx.amount,
      isPostponed: false,
      postponedDay: tx.dueDate,
      postponedMonth: tx.month,
      postponedYear: tx.year || selectedYear,
      mealBenefitType: tx.mealBenefitType || 'Débito',
      weeklyDay: tx.weeklyDay || 'Segunda',
      recurrenceStartDate: tx.recurrenceStartDate,
    });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setEditForm({});
  };

  const handleSaveInline = (id: string, originalTx: Transaction) => {
    if (!editForm.description || !editForm.amount || isNaN(Number(editForm.amount))) {
      alert("Valores inválidos para a transação.");
      return;
    }

    const updatedAmount = Number(editForm.amount);
    
    let targetDueDate = String(editForm.dueDate).padStart(2, '0');
    let targetMonth = editForm.month || originalTx.month;
    let targetYear = editForm.year || originalTx.year;
    let finalDesc = editForm.description;

    if (editForm.isPostponed) {
      if (editForm.postponedDay) {
        targetDueDate = String(editForm.postponedDay).padStart(2, '0');
      }
      if (editForm.postponedMonth) {
        targetMonth = editForm.postponedMonth;
      }
      if (editForm.postponedYear) {
        targetYear = editForm.postponedYear;
      }
      if (!finalDesc.includes('(Postergado)')) {
        finalDesc = `${finalDesc} (Postergado)`;
      }
    }

    const updatedFields: Partial<Transaction> = {
      description: finalDesc,
      category: editForm.category,
      subCategory: editForm.subCategory ?? undefined,
      amount: updatedAmount,
      dueDate: targetDueDate,
      assignee: editForm.assignee,
      status: editForm.status,
      recurring: editForm.recurring,
      recurrenceType: editForm.recurring ? editForm.recurrenceType : undefined,
      month: targetMonth,
      year: targetYear,
      mealBenefitType: (() => {
        const targetCat = editForm.category ?? originalTx.category;
        const targetSub = editForm.subCategory ?? originalTx.subCategory;
        const targetDesc = editForm.description ?? originalTx.description;
        const isEligible = originalTx.type === 'despesa' && isMealBenefitEligible(targetSub, targetCat, targetDesc);
        return isEligible ? (editForm.mealBenefitType || 'Débito') : undefined;
      })(),
      weeklyDay: (editForm.recurring && editForm.recurrenceType === 'semanal') ? (editForm.weeklyDay || 'Segunda') : undefined,
      recurrenceStartDate: editForm.recurrenceStartDate,
    };

    const isAmountChanged = Math.abs(updatedAmount - originalTx.amount) > 0.0001;
    if (originalTx.recurring && isAmountChanged) {
      setUpdateRecurringAmountModal({
        isOpen: true,
        tx: originalTx,
        updatedFields,
        newAmount: updatedAmount,
      });
      return;
    }

    onUpdateTransaction(id, updatedFields);

    setEditId(null);
    setEditForm({});
  };

  const renderRow = (t: Transaction) => {
    const isEditing = editId === t.id;
    const isSelected = selectedTxIds.includes(t.id);
    const _isOverdue = isOverdue(t, selectedYear);

    return (
      <tr 
        key={t.id} 
        id={`row-${t.id}`}
        className={`transition-colors ${
          isSelected 
            ? 'bg-[#7A8F7A]/10 text-slate-900 border-l-4 border-[#5A5A40]' 
            : t.status === 'Realizado' 
              ? 'bg-emerald-50/25 hover:bg-emerald-50/35 text-emerald-800 border-l-4 border-emerald-500/40' 
              : _isOverdue
                ? 'bg-rose-50/40 hover:bg-rose-100/40 border-l-4 border-rose-400 text-slate-800'
                : 'hover:bg-[#F9F8F4] text-slate-800'
        }`}
      >
        {/* Checkbox column */}
        <td className="py-3 px-4 text-center">
          <input 
            type="checkbox"
            checked={isSelected}
            onChange={() => handleToggleSelectRow(t.id)}
            className="rounded border-[#D9D7CE] text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4 cursor-pointer align-middle"
          />
        </td>

        {/* Status / Dar Baixa toggler */}
        <td className="py-3 px-4 text-center">
          <button 
            type="button"
            onClick={() => onToggleStatus(t.id)} 
            className="focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5A5A40]/10 rounded-full inline-block p-1"
            title="Dar Baixa ou Reverter"
          >
            {t.status === 'Realizado' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            ) : (
              <Circle className="w-5 h-5 text-slate-300 hover:text-[#5A5A40]" />
            )}
          </button>
        </td>

        {/* Dia de Vencimento */}
        <td className="py-3 px-4">
          {isEditing ? (
            <input 
              type="number"
              min="1"
              max="31"
              value={editForm.dueDate || ''}
              onChange={(e) => setEditForm(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-16 bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold text-slate-850"
            />
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`font-mono px-2 py-1 rounded text-xs select-none font-bold ${
                _isOverdue 
                  ? 'bg-rose-50 text-rose-800 border border-rose-200' 
                  : 'bg-[#F2EFE8] text-[#5A5A40]'
              }`}>
                Dia {t.dueDate}
              </span>
              {t.recurring && t.recurrenceType === 'semanal' && t.weeklyDay && (
                <span className="text-[9px] text-[#4F3F7B] font-extrabold bg-[#ECE9F2] px-1.5 py-0.5 rounded border border-[#DDD6EC]" title="Despesa semanal">
                  {t.weeklyDay}
                </span>
              )}
              {_isOverdue && (
                <span className="text-[9px] text-rose-600 font-extrabold flex items-center gap-0.5 bg-rose-50/50 px-1 py-0.5 rounded border border-rose-100" title="Vencimento ultrapassado!">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>ATRASADO</span>
                </span>
              )}
            </div>
          )}
        </td>

        {/* Descrição */}
        <td className="py-3 px-4">
          {isEditing ? (
            <div className="flex flex-col gap-2 min-w-[200px]">
              <input 
                type="text"
                value={editForm.description || ''}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                className="bg-white border border-[#D9D7CE] rounded px-2 py-1 text-xs font-semibold w-full outline-none focus:ring-1 focus:ring-[#5A5A40] text-slate-850"
              />
              
              {/* Postergar pagamentos UI */}
              <div className="mt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[10px] text-amber-800 font-extrabold bg-amber-50 px-2 py-1 rounded hover:bg-amber-100 transition-colors border border-amber-200">
                  <input
                    type="checkbox"
                    checked={!!editForm.isPostponed}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setEditForm(prev => ({
                        ...prev,
                        isPostponed: checked,
                        postponedDay: checked ? (prev.postponedDay || prev.dueDate || '01') : undefined,
                        postponedMonth: checked ? (prev.postponedMonth || prev.month || selectedMonth) : undefined,
                        postponedYear: checked ? (prev.postponedYear || prev.year || selectedYear) : undefined
                      }));
                    }}
                    className="rounded border-amber-300 text-amber-700 focus:ring-amber-500 w-3.5 h-3.5"
                  />
                  <span>Postergar Pagamento?</span>
                </label>

                {editForm.isPostponed && (
                  <div className="mt-1.5 p-2 bg-amber-50/50 rounded border border-amber-100 flex flex-wrap items-center gap-1.5 max-w-xs">
                    {/* Day */}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] text-amber-800 font-bold uppercase">Dia</span>
                      <input 
                        type="number"
                        min="1"
                        max="31"
                        value={editForm.postponedDay || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, postponedDay: String(e.target.value).padStart(2, '0') }))}
                        className="w-12 bg-white border border-amber-200 rounded px-1 py-0.5 text-[10px] font-semibold focus:ring-1 focus:ring-amber-500 outline-none text-slate-850"
                      />
                    </div>

                    {/* Month */}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] text-amber-800 font-bold uppercase">Mês</span>
                      <select
                        value={editForm.postponedMonth || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, postponedMonth: e.target.value }))}
                        className="bg-white border border-amber-200 rounded px-1 py-0.5 text-[10px] font-semibold focus:ring-1 focus:ring-amber-500 outline-none text-slate-850"
                      >
                        {MONTHS.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    {/* Year */}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] text-amber-800 font-bold uppercase">Ano</span>
                      <select
                        value={editForm.postponedYear || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, postponedYear: Number(e.target.value) }))}
                        className="bg-white border border-amber-200 rounded px-1 py-0.5 text-[10px] font-semibold focus:ring-1 focus:ring-amber-500 outline-none text-slate-850"
                      >
                        {[2025, 2026, 2027, 2028].map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <span className={`${t.status === 'Realizado' ? 'line-through text-[#8C8A7B] font-medium' : 'font-semibold text-slate-950'}`}>
              {t.description}
            </span>
          )}
        </td>

        {/* Categoria */}
        <td className="py-3 px-4">
          {isEditing ? (
            <div className="flex flex-col gap-1.5">
              <select
                value={editForm.category || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const targetCat = categories.find(c => c.name === val);
                  const firstSub = targetCat?.subcategories && targetCat.subcategories.length > 0 ? targetCat.subcategories[0].name : '';
                  setEditForm(prev => ({ ...prev, category: val, subCategory: firstSub }));
                }}
                className="bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold text-slate-850"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>

              {/* Subcategory and payment method select during inline edit */}
              {(() => {
                const activeCatObj = categories.find(c => c.name === (editForm.category || t.category));
                const subs = activeCatObj?.subcategories || [];
                const currentSub = editForm.subCategory !== undefined ? editForm.subCategory : t.subCategory;
                const currentCat = editForm.category || t.category;
                const currentDesc = editForm.description || t.description;
                const isEligible = isMealBenefitEligible(currentSub, currentCat, currentDesc);
                return (
                  <div className="flex flex-col gap-1.5 mt-1">
                    {subs.length > 0 && (
                      <select
                        value={editForm.subCategory || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, subCategory: e.target.value }))}
                        className="bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold text-slate-850"
                      >
                        <option value="">Sem subcategoria</option>
                        {subs.map(s => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    )}
                    {isEligible && t.type === 'despesa' && (
                      <div className="mt-0.5 p-1.5 bg-emerald-50/60 rounded border border-emerald-200">
                        <span className="text-[8px] font-black text-emerald-800 uppercase block mb-1">Método de Pagamento</span>
                        <select
                          value={editForm.mealBenefitType && editForm.mealBenefitType !== 'Nenhum' ? editForm.mealBenefitType : 'Débito'}
                          onChange={(e) => setEditForm(prev => ({ ...prev, mealBenefitType: e.target.value as any }))}
                          className="bg-white border border-emerald-300 rounded px-1.5 py-1 text-[11px] font-semibold text-slate-850 focus:ring-1 focus:ring-emerald-500 outline-none w-full"
                        >
                          <option value="Débito">Débito</option>
                          <option value="VR">VR (Vale Refeição)</option>
                          <option value="VA">VA (Vale Alimentação)</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="flex flex-col">
              <span className="text-xs text-[#8C8A7B] font-semibold">{t.category}</span>
              {t.subCategory && (
                <span className="text-[10px] text-[#5A5A40] font-mono font-medium leading-tight select-none mt-0.5 flex items-center gap-1.5 flex-wrap">
                  └─ {t.subCategory}
                  {t.mealBenefitType && t.mealBenefitType !== 'Nenhum' && (
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                      t.mealBenefitType === 'VR' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : t.mealBenefitType === 'VA'
                        ? 'bg-teal-50 text-teal-700 border-teal-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`} title={`Método de pagamento: ${t.mealBenefitType}`}>
                      {t.mealBenefitType}
                    </span>
                  )}
                </span>
              )}
              {!t.subCategory && t.mealBenefitType && t.mealBenefitType !== 'Nenhum' && (
                <span className="mt-1">
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                    t.mealBenefitType === 'VR' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : t.mealBenefitType === 'VA'
                      ? 'bg-teal-50 text-teal-700 border-teal-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`} title={`Método de pagamento: ${t.mealBenefitType}`}>
                    {t.mealBenefitType}
                  </span>
                </span>
              )}
            </div>
          )}
        </td>

        {/* Responsável */}
        <td className="py-3 px-4">
          {isEditing ? (
            <select
              value={editForm.assignee || ''}
              onChange={(e) => setEditForm(prev => ({ ...prev, assignee: e.target.value as AssigneeType }))}
              className="bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold text-slate-850"
            >
              {assignees.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
              {!assignees.includes('Ambos') && <option value="Ambos">Ambos</option>}
            </select>
          ) : (
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              (() => {
                const name = t.assignee;
                const nameLower = name.toLowerCase();
                if (nameLower.includes('ambos') || nameLower.includes('conjunto') || nameLower.includes('todos')) {
                  return 'bg-[#7A8F7A]/15 text-emerald-800 border-[#7A8F7A]/30';
                }
                const idx = assignees.indexOf(name);
                if (idx === 0) {
                  return 'bg-[#5A5A40]/10 text-[#5A5A40] border-[#5A5A40]/25';
                } else if (idx === 1) {
                  return 'bg-[#C1664A]/10 text-[#C1664A] border-[#C1664A]/25';
                } else {
                  return 'bg-amber-50 text-amber-800 border-amber-200';
                }
              })()
            }`}>
              {t.assignee}
            </span>
          )}
        </td>

        {/* Valor */}
        <td className="py-3 px-4 text-right">
          {isEditing ? (
            <input 
              type="number"
              step="0.01"
              value={editForm.amount || ''}
              onChange={(e) => setEditForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
              className="w-24 text-right bg-white border border-[#D9D7CE] rounded px-1.5 py-1 text-xs font-semibold text-slate-850"
            />
          ) : (
            <span className={`font-bold font-mono ${t.type === 'receita' ? 'text-emerald-700' : 'text-slate-900'} ${t.status === 'Realizado' && 'opacity-60'}`}>
              {t.type === 'receita' ? '+' : '-'} {formatMoney(t.amount)}
            </span>
          )}
        </td>

        {/* Recorrente Badge */}
        <td className="py-3 px-4 text-center">
          {isEditing ? (
            <div className="flex flex-col items-center gap-1">
              <label className="flex items-center gap-1 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={!!editForm.recurring}
                  onChange={(e) => setEditForm(prev => ({ 
                    ...prev, 
                    recurring: e.target.checked,
                    recurrenceType: e.target.checked ? (prev.recurrenceType || 'mensal') : undefined 
                  }))}
                  className="rounded border-[#D9D7CE] text-[#5A5A40] w-4 h-4"
                />
                <span className="text-[10px] text-slate-500 font-bold">Sim</span>
              </label>
              {editForm.recurring && (
                <div className="flex flex-col gap-1 w-full max-w-[90px]">
                  <select
                    value={editForm.recurrenceType || 'mensal'}
                    onChange={(e) => setEditForm(prev => ({ ...prev, recurrenceType: e.target.value as any }))}
                    className="bg-white border border-[#D9D7CE] rounded px-1 py-0.5 text-[9px] font-black text-slate-700 outline-none focus:ring-1 focus:ring-[#5A5A40]"
                  >
                    <option value="semanal">Semanal</option>
                    <option value="mensal">Mensal</option>
                    <option value="anual">Anual</option>
                  </select>
                  {editForm.recurrenceType === 'semanal' && (
                    <select
                      value={editForm.weeklyDay || 'Segunda'}
                      onChange={(e) => setEditForm(prev => ({ ...prev, weeklyDay: e.target.value as any }))}
                      className="bg-white border border-[#D9D7CE] rounded px-1 py-0.5 text-[9px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-[#5A5A40]"
                    >
                      {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border inline-block ${
                t.recurring 
                  ? (t.recurrenceType === 'semanal'
                      ? 'bg-sky-50 text-sky-700 border-sky-200'
                      : t.recurrenceType === 'anual'
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200' // mensal
                    )
                  : 'bg-neutral-50 text-neutral-500 border-neutral-200'
              }`}>
                {t.recurring 
                  ? (t.recurrenceType || 'mensal') 
                  : 'Único'
                }
              </span>
              {t.recurring && t.recurrenceType === 'semanal' && t.weeklyDay && (
                <span className="text-[9px] text-[#4F3F7B] font-extrabold bg-[#ECE9F2] px-1.5 py-0.2 rounded border border-[#DDD6EC]" title="Dia da semana da despesa">
                  {t.weeklyDay}
                </span>
              )}
            </div>
          )}
        </td>

        {/* Operações */}
        <td className="py-3 px-4 text-center font-bold">
          {isEditing ? (
            <div className="flex gap-2 justify-center">
              <button 
                type="button"
                onClick={() => handleSaveInline(t.id, t)}
                className="text-emerald-700 hover:text-emerald-900 p-1 bg-emerald-50 rounded-lg border border-emerald-150"
                title="Salvar alterações"
              >
                <Save className="w-4 h-4" />
              </button>
              <button 
                type="button"
                onClick={handleCancelEdit}
                className="text-slate-400 hover:text-slate-600 p-1 bg-[#F5F4EF] rounded-lg border border-slate-200"
                title="Cancelar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2 justify-center">
              <button 
                type="button"
                onClick={() => handleStartEdit(t)}
                className="text-[#5A5A40] hover:text-[#4A4A33] hover:bg-[#F2EFE8] p-1.5 rounded-lg border border-transparent hover:border-[#D9D7CE] transition-all"
                title="Editar registro"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button 
                type="button"
                onClick={() => {
                  if (t.recurring) {
                    setDeleteRecurringModal({ isOpen: true, tx: t });
                  } else {
                    askConfirmation(
                      "Confirmar Exclusão",
                      `Deseja realmente excluir o lançamento "${t.description || 'este registro'}" de forma irreversível?`,
                      () => {
                        onDeleteTransaction(t.id);
                      }
                    );
                  }
                }}
                className="text-[#C1664A] hover:text-rose-800 hover:bg-[#C1664A]/10 p-1.5 rounded-lg border border-transparent hover:border-[#C1664A]/20 transition-all cursor-pointer"
                title="Excluir"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Topo: Seletor de Modo (Tabela / Calendário) e Botão Rápido de Backup Geral Excel */}
      {(moduleSettings.plannerCalendar || moduleSettings.plannerExcelBackup) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#EBE9E0] shadow-xs">
          {moduleSettings.plannerCalendar && moduleSettings.plannerDetailedTable ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#8C8A7B] uppercase tracking-wider hidden sm:inline">Visualização:</span>
              <div className="flex items-center bg-[#F2EFE8] p-1 rounded-xl border border-[#D9D7CE]/70">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-[#5A5A40] text-white shadow-xs'
                      : 'text-[#7A786B] hover:text-[#5A5A40]'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Tabela Detalhada
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('calendar')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'calendar'
                      ? 'bg-[#5A5A40] text-white shadow-xs'
                      : 'text-[#7A786B] hover:text-[#5A5A40]'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Calendário de Vencimentos
                </button>
              </div>
            </div>
          ) : (
            <div />
          )}

          {moduleSettings.plannerExcelBackup && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => exportCompleteDatabaseToExcel(transactions, categories, 'Casal')}
                className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                title="Baixar planilha Excel (.xlsx) completa com todo o histórico de lançamentos cadastrados"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                <span className="text-xs font-black">Backup Base Completa (.xlsx)</span>
              </button>
            </div>
          )}
        </div>
      )}

      {viewMode === 'calendar' ? (
        <FinancialCalendar 
          selectedMonth={selectedMonth}
          transactions={transactions}
          onToggleStatus={onToggleStatus}
        />
      ) : (
        <>
          {/* Mini resumo do planejamento mensal */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#F2EFE8] p-4 rounded-2xl border border-[#EBE9E0]">
        <div className="bg-white p-4 rounded-xl shadow-2xs border border-[#EBE9E0]">
          <span className="text-[10px] text-[#8C8A7B] font-bold uppercase block">Previsto vs. Realizado</span>
          <p className="text-xl font-serif font-black text-[#5A5A40] mt-1">
            {formatMoney(summary.plannedIncome)} <span className="text-xs text-[#8C8A7B] font-normal font-sans">receita</span>
          </p>
          <span className="text-[11px] text-emerald-700 font-semibold">Realizada: {formatMoney(summary.realizedIncome)}</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-2xs border border-[#EBE9E0]">
          <span className="text-[10px] text-[#8C8A7B] font-bold uppercase block">Contas Planejadas</span>
          <p className="text-xl font-serif font-black text-[#C1664A] mt-1">
            {formatMoney(summary.plannedExpense)} <span className="text-xs text-[#8C8A7B] font-normal font-sans">despesa</span>
          </p>
          <span className="text-[11px] text-[#C1664A] font-semibold">Realizada: {formatMoney(summary.realizedExpense)}</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-2xs border border-[#EBE9E0]">
          <span className="text-[10px] text-[#8C8A7B] font-bold uppercase block">Resultados Projetados</span>
          <p className={`text-xl font-serif font-black mt-1 ${summary.differencePlanned >= 0 ? 'text-[#5A5A40]' : 'text-[#C1664A]'}`}>
            {formatMoney(summary.differencePlanned)}
          </p>
          <span className="text-[11px] text-[#8C8A7B]">Saldo Planejado</span>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-2xs border border-[#EBE9E0]">
          <span className="text-[10px] text-[#8C8A7B] font-bold uppercase block">Resultados Realizados</span>
          <p className={`text-xl font-serif font-black mt-1 ${summary.differenceRealized >= 0 ? 'text-[#7A8F7A]' : 'text-[#C1664A]'}`}>
            {formatMoney(summary.differenceRealized)}
          </p>
          <span className="text-[11px] text-[#8C8A7B]">Saldo Executado do Mês</span>
        </div>
      </div>

      {/* Controle de Visualização do Painel Executivo */}
      {moduleSettings.plannerExecutiveSummary && (
        <>
          <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-[#EBE9E0] shadow-2xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#5A5A40] shrink-0" />
          <span className="text-[11px] font-black uppercase text-[#5A5A40] tracking-wider">Painel Executivo Mensal</span>
          <span className="text-[10px] text-[#8C8A7B] font-medium hidden sm:inline">• Consolidação por categoria e responsável</span>
        </div>
        <button
          onClick={() => setShowConsolidatedTables(!showConsolidatedTables)}
          className="text-[10px] font-extrabold uppercase tracking-wider text-[#5A5A40] hover:text-[#4A4A33] px-3 py-1.5 bg-[#F2EFE8] hover:bg-[#EBE9E0] border border-[#D9D7CE] rounded-lg transition-all flex items-center gap-1.5 shadow-3xs"
          title={showConsolidatedTables ? "Ocultar resumo executivo" : "Exibir resumo executivo"}
        >
          {showConsolidatedTables ? 'Ocultar Quadros' : 'Exibir Quadros'}
        </button>
      </div>

      {/* Visão Executiva Agrupada: Receitas e Despesas por Categoria e Responsável */}
      {showConsolidatedTables && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Quadro de Receitas (Ordenado por Quem Recebe) */}
          <div className="bg-white p-4 rounded-[1.25rem] border border-[#EBE9E0] shadow-3xs flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#F5F4EF] pb-2 mb-2.5">
              <span className="text-[11px] text-[#526352] font-black uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#526352] shrink-0"></span>
                Quadro de Receitas (Ordenado por Quem Recebe)
              </span>
              <button
                type="button"
                onClick={() => setShowReceitasTable(!showReceitasTable)}
                className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-[#D9D7CE] rounded-lg transition-colors text-slate-700 flex items-center gap-1 cursor-pointer select-none"
              >
                {showReceitasTable ? 'Ocultar Quadro' : 'Exibir Quadro'}
              </button>
            </div>

            {showReceitasTable ? (
              <div className="overflow-x-auto animate-fadeIn">
                <table className="w-full text-left text-[11px] font-semibold border-collapse">
                  <thead>
                    <tr className="border-b border-[#EBE9E0] text-[#8C8A7B] uppercase font-bold text-[10px]">
                      <th className="pb-1.5 w-[32%] text-left pl-1">Categoria</th>
                      <th className="pb-1.5 w-[22%] text-left">Quem Recebe</th>
                      <th className="pb-1.5 text-right w-[15%]">Planejado</th>
                      <th className="pb-1.5 text-right w-[15%]">Realizado</th>
                      <th className="pb-1.5 text-right w-[16%]">Pendente</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F4EF] text-slate-700">
                    {Object.keys(receitasByPayer).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-4 text-center text-[#8C8A7B] font-normal italic">
                          Nenhuma receita registrada neste mês.
                        </td>
                      </tr>
                    ) : (
                      (Object.entries(receitasByPayer) as [string, typeof groupSummary.receitas][]).map(([payer, rows]) => {
                        const payerPlanned = rows.reduce((sum, r) => sum + r.planned, 0);
                        const payerRealized = rows.reduce((sum, r) => sum + r.realized, 0);
                        const payerPending = Math.max(0, payerPlanned - payerRealized);
                        const isExpanded = Boolean(expandedReceitaCards[payer]);

                        return (
                          <React.Fragment key={payer}>
                            {/* Payer Header Row inside table */}
                            <tr className="bg-[#FAF9F5] border-t border-[#EBE9E0]/70">
                              <td colSpan={2} className="py-2.5 pl-2 font-bold text-[10px]">
                                <div className="flex items-center gap-2 select-none">
                                  <button
                                    type="button"
                                    onClick={() => setExpandedReceitaCards(prev => ({ ...prev, [payer]: !prev[payer] }))}
                                    className="w-4 h-4 flex items-center justify-center bg-white border border-[#D9D7CE] rounded-md text-[11px] font-black text-slate-700 hover:bg-slate-50 cursor-pointer shadow-3xs hover:border-[#8C8A7B]"
                                    title={isExpanded ? `Recolher ${payer}` : `Expandir ${payer}`}
                                  >
                                    {isExpanded ? '−' : '+'}
                                  </button>
                                  <span className="uppercase tracking-wider text-slate-700 font-extrabold">Quem Recebe: {payer}</span>
                                </div>
                              </td>
                              <td className="py-2.5 text-right font-mono text-slate-500 font-bold">
                                {formatMoney(payerPlanned)}
                              </td>
                              <td className="py-2.5 text-right font-mono text-emerald-700 font-bold">
                                {formatMoney(payerRealized)}
                              </td>
                              <td className="py-2.5 text-right font-mono text-amber-700 font-bold">
                                {formatMoney(payerPending)}
                              </td>
                            </tr>

                            {/* Detailed Rows for this Receiver */}
                            {isExpanded && rows.map((row, idx) => {
                              const hasRealized = row.realized > 0;
                              const pending = Math.max(0, row.planned - row.realized);
                              return (
                                <tr key={`${payer}_${idx}`} className="hover:bg-[#F9F8F4] transition-colors">
                                  <td className="py-1.5 pl-8 pr-2 text-slate-900 truncate max-w-[130px]" title={row.category}>
                                    {row.category}
                                  </td>
                                  <td className="py-1.5 pr-2">
                                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/15">
                                      {row.assignee}
                                    </span>
                                  </td>
                                  <td className="py-1.5 text-right font-mono text-slate-500">
                                    {formatMoney(row.planned)}
                                  </td>
                                  <td className={`py-1.5 text-right font-mono font-bold ${hasRealized ? 'text-emerald-700' : 'text-slate-900'}`}>
                                    {formatMoney(row.realized)}
                                  </td>
                                  <td className={`py-1.5 text-right font-mono ${pending > 0 ? 'text-amber-700 font-bold' : 'text-slate-400 font-normal'}`}>
                                    {formatMoney(pending)}
                                  </td>
                                </tr>
                              );
                            })}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                  {groupSummary.receitas.length > 0 && (
                    <tfoot>
                      <tr className="border-t border-[#D9D7CE] font-bold text-slate-900 bg-[#F9F8F4]/40 text-[10px]">
                        <td colSpan={2} className="py-2 pl-2 font-extrabold uppercase text-[#8C8A7B]">Total Geral</td>
                        <td className="py-2 text-right font-mono text-slate-600 font-bold">
                          {formatMoney(groupSummary.receitas.reduce((acc, curr) => acc + curr.planned, 0))}
                        </td>
                        <td className="py-2 text-right font-mono text-emerald-800 font-black">
                          {formatMoney(groupSummary.receitas.reduce((acc, curr) => acc + curr.realized, 0))}
                        </td>
                        <td className="py-2 text-right font-mono text-amber-800 font-black">
                          {formatMoney(groupSummary.receitas.reduce((acc, curr) => acc + Math.max(0, curr.planned - curr.realized), 0))}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            ) : (
              <div className="py-6 text-center text-[#8C8A7B] text-xs font-semibold italic bg-[#FAF9F5] border border-dashed border-[#D9D7CE] rounded-xl animate-fadeIn">
                O quadro de receitas por quem recebe está oculto. Clique em &quot;Exibir Quadro&quot; para visualizá-lo.
              </div>
            )}
          </div>

          {/* Quadro de Despesas */}
          <div className="bg-white p-4 rounded-[1.25rem] border border-[#EBE9E0] shadow-3xs flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#F5F4EF] pb-2 mb-2.5">
              <span className="text-[11px] text-[#C1664A] font-black uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#C1664A] shrink-0"></span>
                Quadro de Despesas (Ordenado por Payer)
              </span>
              <button
                type="button"
                onClick={() => setShowPayerTable(!showPayerTable)}
                className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-[#D9D7CE] rounded-lg transition-colors text-slate-700 flex items-center gap-1 cursor-pointer select-none"
              >
                {showPayerTable ? 'Ocultar Quadro' : 'Exibir Quadro'}
              </button>
            </div>

            {showPayerTable ? (
              <div className="overflow-x-auto animate-fadeIn">
                <table className="w-full text-left text-[11px] font-semibold border-collapse">
                  <thead>
                    <tr className="border-b border-[#EBE9E0] text-[#8C8A7B] uppercase font-bold text-[10px]">
                      <th className="pb-1.5 w-[32%] text-left pl-1">Categoria</th>
                      <th className="pb-1.5 w-[22%] text-left">Responsável</th>
                      <th className="pb-1.5 text-right w-[15%]">Planejado</th>
                      <th className="pb-1.5 text-right w-[15%]">Realizado</th>
                      <th className="pb-1.5 text-right w-[16%]">Pendente</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F4EF] text-slate-700">
                    {Object.keys(despesasByPayer).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-4 text-center text-[#8C8A7B] font-normal italic">
                          Nenhuma despesa registrada neste mês.
                        </td>
                      </tr>
                    ) : (
                      (Object.entries(despesasByPayer) as [string, typeof groupSummary.despesas][]).map(([payer, rows]) => {
                        const payerPlanned = rows.reduce((sum, r) => sum + r.planned, 0);
                        const payerRealized = rows.reduce((sum, r) => sum + r.realized, 0);
                        const payerPending = Math.max(0, payerPlanned - payerRealized);
                        const isExpanded = Boolean(expandedPayerCards[payer]);

                        return (
                          <React.Fragment key={payer}>
                            {/* Payer Card Header Row inside table */}
                            <tr className="bg-[#FAF9F5] border-t border-[#EBE9E0]/70">
                              <td colSpan={2} className="py-2.5 pl-2 font-bold text-[10px]">
                                <div className="flex items-center gap-2 select-none">
                                  <button
                                    type="button"
                                    onClick={() => setExpandedPayerCards(prev => ({ ...prev, [payer]: !prev[payer] }))}
                                    className="w-4 h-4 flex items-center justify-center bg-white border border-[#D9D7CE] rounded-md text-[11px] font-black text-slate-700 hover:bg-slate-50 cursor-pointer shadow-3xs hover:border-[#8C8A7B]"
                                    title={isExpanded ? `Recolher ${payer}` : `Expandir ${payer}`}
                                  >
                                    {isExpanded ? '−' : '+'}
                                  </button>
                                  <span className="uppercase tracking-wider text-slate-700 font-extrabold">Responsável: {payer}</span>
                                </div>
                              </td>
                              <td className="py-2.5 text-right font-mono text-slate-500 font-bold">
                                {formatMoney(payerPlanned)}
                              </td>
                              <td className="py-2.5 text-right font-mono text-[#C1664A] font-bold">
                                {formatMoney(payerRealized)}
                              </td>
                              <td className="py-2.5 text-right font-mono text-[#C1664A] font-bold">
                                {formatMoney(payerPending)}
                              </td>
                            </tr>

                            {/* Detailed Rows for this Payer */}
                            {isExpanded && rows.map((row, idx) => {
                              const hasRealized = row.realized > 0;
                              const pending = Math.max(0, row.planned - row.realized);
                              return (
                                <tr key={`${payer}_${idx}`} className="hover:bg-[#F9F8F4] transition-colors">
                                  <td className="py-1.5 pl-8 pr-2 text-slate-900 truncate max-w-[130px]" title={row.category}>
                                    {row.category}
                                  </td>
                                  <td className="py-1.5 pr-2">
                                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                                      {row.assignee}
                                    </span>
                                  </td>
                                  <td className="py-1.5 text-right font-mono text-slate-500">
                                    {formatMoney(row.planned)}
                                  </td>
                                  <td className={`py-1.5 text-right font-mono font-bold ${hasRealized ? 'text-[#C1664A]' : 'text-slate-900'}`}>
                                    {formatMoney(row.realized)}
                                  </td>
                                  <td className={`py-1.5 text-right font-mono ${pending > 0 ? 'text-[#C1664A] font-bold' : 'text-slate-400 font-normal'}`}>
                                    {formatMoney(pending)}
                                  </td>
                                </tr>
                              );
                            })}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                  {groupSummary.despesas.length > 0 && (
                    <tfoot>
                      <tr className="border-t border-[#D9D7CE] font-bold text-slate-900 bg-[#F9F8F4]/40 text-[10px]">
                        <td colSpan={2} className="py-2 pl-2 font-extrabold uppercase text-[#8C8A7B]">Total Geral</td>
                        <td className="py-2 text-right font-mono text-slate-600 font-bold">
                          {formatMoney(groupSummary.despesas.reduce((acc, curr) => acc + curr.planned, 0))}
                        </td>
                        <td className="py-2 text-right font-mono text-[#C1664A] font-black">
                          {formatMoney(groupSummary.despesas.reduce((acc, curr) => acc + curr.realized, 0))}
                        </td>
                        <td className="py-2 text-right font-mono text-[#C1664A] font-black">
                          {formatMoney(groupSummary.despesas.reduce((acc, curr) => acc + Math.max(0, curr.planned - curr.realized), 0))}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            ) : (
              <div className="py-6 text-center text-[#8C8A7B] text-xs font-semibold italic bg-[#FAF9F5] border border-dashed border-[#D9D7CE] rounded-xl animate-fadeIn">
                O quadro de despesas por payer está oculto. Clique em &quot;Exibir Quadro&quot; para visualizá-lo.
              </div>
            )}
          </div>
        </div>
        )}
      </>
      )}

      {/* Toolbar & Controles e Copiar Planejamento */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3 bg-white p-3.5 rounded-2xl border border-[#EBE9E0] shadow-sm">
        
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold py-2 px-3 rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
            title="Adicionar lançamento neste mês"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[11px] leading-tight font-black">Novo Lançamento</span>
          </button>

          {moduleSettings.plannerExcelBackup && (
            <button 
              onClick={() => setShowExportDialog(!showExportDialog)}
              className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-800 border border-emerald-600/25 font-bold py-2 px-3 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              title="Exportar dados para planilha Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="text-[11px] leading-tight">Exportar Excel</span>
            </button>
          )}
        </div>

        {/* Dynamic export picker dialog (embedded inline for safety) */}
        {showExportDialog && (
          <div className="bg-[#FAF9F5] border border-emerald-500/30 p-2.5 rounded-xl flex flex-wrap items-center gap-3 text-xs w-full lg:max-w-xl shadow-inner border-l-4 border-emerald-600 animate-fadeIn">
            <span className="font-bold text-slate-800 flex items-center gap-1">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Exportar para Excel:
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  handleExportMonth();
                  setShowExportDialog(false);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer transition-colors"
                title={`Baixar todas as contas e transações de ${selectedMonth}`}
              >
                Mês Atual ({selectedMonth})
              </button>
              <button 
                onClick={() => {
                  handleExportYear();
                  setShowExportDialog(false);
                }}
                className="bg-slate-600 hover:bg-slate-700 text-white font-extrabold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer transition-colors"
                title={`Baixar todas as transações de ${selectedYear}`}
              >
                Ano Completo ({selectedYear})
              </button>
              <button 
                onClick={() => setShowExportDialog(false)}
                className="text-slate-500 font-bold hover:text-slate-800 text-[11px] px-1 py-1"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Instant visual search bar */}
        <div className="relative w-full lg:max-w-xs">
          <Search className="w-4 h-4 text-[#8C8A7B] absolute left-3 top-3" />
          <input 
            type="text"
            placeholder="Buscar por descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F9F8F4] placeholder-[#8C8A7B] rounded-xl border border-[#D9D7CE] outline-none focus:bg-white focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] transition-all font-semibold text-slate-800"
          />
        </div>
      </div>

      {/* Formulário de Cadastro Rápido (Expansível) */}
      {showAddForm && (
        <form onSubmit={handleAddNewItem} className="bg-white border border-[#D9D7CE] p-6 rounded-[2rem] shadow-sm relative animate-fadeIn">
          <button 
            type="button" 
            onClick={() => setShowAddForm(false)} 
            className="absolute right-4 top-4 text-[#8C8A7B] hover:text-slate-800 p-1 bg-[#F5F4EF]/70 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
          
          <h3 className="font-serif font-bold text-[#4A4A35] text-base mb-5 flex items-center gap-1.5 uppercase tracking-wide">
            <Sparkles className="w-4 h-4 text-[#C1664A]" />
            Novo Registro para o mês de {selectedMonth}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Tipo */}
            <div>
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Tipo de Lançamento</label>
              <div className="grid grid-cols-2 bg-[#F2EFE8] p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    const matchedCat = categories.find(c => c.type === 'receita');
                    const catName = matchedCat ? matchedCat.name : 'Rendimentos';
                    const firstSub = matchedCat?.subcategories && matchedCat.subcategories.length > 0 ? matchedCat.subcategories[0].name : '';
                    setNewTx(prev => ({ ...prev, type: 'receita', category: catName, subCategory: firstSub }));
                  }}
                  className={`py-1.5 rounded-md font-bold text-xs transition-colors ${newTx.type === 'receita' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-[#7A786B]'}`}
                >
                  Receita
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const matchedCat = categories.find(c => c.type === 'despesa');
                    const catName = matchedCat ? matchedCat.name : 'Alimentação';
                    const firstSub = matchedCat?.subcategories && matchedCat.subcategories.length > 0 ? matchedCat.subcategories[0].name : '';
                    setNewTx(prev => ({ ...prev, type: 'despesa', category: catName, subCategory: firstSub }));
                  }}
                  className={`py-1.5 rounded-md font-bold text-xs transition-colors ${newTx.type === 'despesa' ? 'bg-white text-rose-700 shadow-2xs' : 'text-[#7A786B]'}`}
                >
                  Despesa
                </button>
              </div>
            </div>

            {/* Descrição */}
            <div className="md:col-span-2">
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Descrição Comercial</label>
              <input 
                type="text"
                placeholder="Ex. Supermercado Pão de Açúcar, Parcela MBA..."
                value={newTx.description}
                onChange={(e) => setNewTx(prev => ({ ...prev, description: e.target.value }))}
                className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
              />
            </div>

            {/* Valor */}
            <div>
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Valor (R$)</label>
              <input 
                type="number"
                step="0.01"
                placeholder="0,00"
                value={newTx.amount}
                onChange={(e) => setNewTx(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
              />
            </div>

            {/* Categoria */}
            <div>
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Categoria de Orçamento</label>
              <select
                value={newTx.category}
                onChange={(e) => {
                  const val = e.target.value;
                  const targetCat = categories.find(c => c.name === val);
                  const defaultSub = targetCat?.subcategories && targetCat.subcategories.length > 0 ? targetCat.subcategories[0].name : '';
                  setNewTx(prev => ({ ...prev, category: val, subCategory: defaultSub }));
                }}
                className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
              >
                {availableCategories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Subcategoria */}
            {(() => {
              const currentCatObj = categories.find(c => c.name === newTx.category);
              const subs = currentCatObj?.subcategories || [];
              const hasSubs = subs.length > 0;
              return (
                <div className="space-y-3">
                  <div className={`transition-all duration-300 ${hasSubs ? 'opacity-100' : 'opacity-60'}`}>
                    <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Subcategoria</label>
                    <select
                      value={newTx.subCategory || ''}
                      disabled={!hasSubs}
                      onChange={(e) => setNewTx(prev => ({ ...prev, subCategory: e.target.value }))}
                      className={`w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none ${
                        !hasSubs ? 'bg-[#F9F8F4] text-[#8C8A7B] cursor-not-allowed border-[#EBE9E0]' : ''
                      }`}
                    >
                      {hasSubs ? (
                        <>
                          <option value="">Sem subcategoria</option>
                          {subs.map(s => (
                            <option key={s.id} value={s.name}>{s.name}</option>
                          ))}
                        </>
                      ) : (
                        <option value="">Sem subcategorias</option>
                      )}
                    </select>
                  </div>

                  {newTx.type === 'despesa' && isMealBenefitEligible(newTx.subCategory, newTx.category, newTx.description) && (
                    <div className="animate-fadeIn p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-extrabold text-[#5A5A40] uppercase block">
                          Método de Pagamento
                        </label>
                        <span className="text-[9px] font-black text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded uppercase tracking-wider">
                          Débito / VR / VA
                        </span>
                      </div>
                      <select
                        value={newTx.mealBenefitType && newTx.mealBenefitType !== 'Nenhum' ? newTx.mealBenefitType : 'Débito'}
                        onChange={(e) => setNewTx(prev => ({ ...prev, mealBenefitType: e.target.value as any }))}
                        className="w-full bg-white border border-emerald-300 rounded-lg py-2.5 px-3 text-xs font-semibold focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none text-slate-800"
                      >
                        <option value="Débito">Débito</option>
                        <option value="VR">VR (Vale Refeição)</option>
                        <option value="VA">VA (Vale Alimentação)</option>
                      </select>
                      <span className="text-[10px] text-[#7A786B] block">
                        Defina se este lançamento será pago no Débito da conta corrente ou pelos vales VR / VA.
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Dia de Vencimento */}
            {newTx.recurring && newTx.recurrenceType === 'semanal' ? (
              <div className="p-3 bg-sky-50/80 border border-sky-200/80 rounded-lg flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <div className="text-xs text-sky-900 leading-snug">
                  <span className="font-bold block text-sky-950">Recorrência Semanal Ativa:</span>
                  O dia do mês é dispensado — a data exata de cada lançamento é calculada automaticamente pelo dia da semana (<strong className="font-semibold">{newTx.weeklyDay || 'Segunda'}</strong>) e a data inicial.
                </div>
              </div>
            ) : (
              <div>
                <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Vencimento (Dia do Mês)</label>
                <input 
                  type="number"
                  min="1"
                  max="31"
                  value={newTx.dueDate}
                  onChange={(e) => setNewTx(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
                />
              </div>
            )}

            {/* Responsável */}
            <div>
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Responsável</label>
              <select
                value={newTx.assignee}
                onChange={(e) => setNewTx(prev => ({ ...prev, assignee: e.target.value as AssigneeType }))}
                className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
              >
                {assignees.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
                {!assignees.includes('Ambos') && <option value="Ambos">Ambos</option>}
              </select>
            </div>

            {/* Ano */}
            <div>
              <label className="text-[11px] font-extrabold text-[#7A786B] uppercase block mb-1.5">Ano do Lançamento</label>
              <input 
                type="number"
                min="2000"
                max="2100"
                value={newTx.year || ''}
                onChange={(e) => setNewTx(prev => ({ ...prev, year: e.target.value }))}
                className="w-full bg-white border border-[#D9D7CE] rounded-lg py-2.5 px-3.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
              />
            </div>

            {/* Status & Checkbox Recurrent */}
            <div className="flex flex-col gap-4 mt-6">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={newTx.recurring}
                    onChange={(e) => setNewTx(prev => ({ ...prev, recurring: e.target.checked }))}
                    className="rounded border-[#D9D7CE] text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-slate-700">Lançamento Recorrente</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={newTx.status === 'Realizado'}
                    onChange={(e) => setNewTx(prev => ({ ...prev, status: e.target.checked ? 'Realizado' : 'Planejado' }))}
                    className="rounded border-[#D9D7CE] text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-slate-700">Já Liquidado / Realizado</span>
                </label>
              </div>

              {/* Recurrence Type Grid Buttons */}
              {newTx.recurring && (
                <div className="p-3 bg-[#F2EFE8]/70 border border-[#D9D7CE]/50 rounded-xl space-y-3 animate-fadeIn max-w-sm">
                  <div>
                    <label className="text-[10px] font-extrabold text-[#7A786B] uppercase block mb-1">Periodicidade da Recorrência</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'semanal', label: 'Semanal' },
                        { value: 'mensal', label: 'Mensal' },
                        { value: 'anual', label: 'Anual' }
                      ].map((opt) => {
                        const isSelected = newTx.recurrenceType === opt.value;
                        return (
                          <button
                            type="button"
                            key={opt.value}
                            onClick={() => setNewTx(prev => ({ ...prev, recurrenceType: opt.value as any }))}
                            className={`py-1.5 px-2 text-[10px] font-bold rounded-lg border transition-all cursor-pointer text-center ${
                              isSelected 
                                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs' 
                                : 'bg-white text-slate-700 border-[#D9D7CE] hover:bg-[#F2EFE8]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {newTx.recurrenceType === 'semanal' && (
                    <div className="pt-2.5 border-t border-[#D9D7CE]/40 space-y-2.5 animate-fadeIn">
                      <div>
                        <label className="text-[10px] font-extrabold text-[#7A786B] uppercase block mb-1">
                          Dia da Semana da Despesa
                        </label>
                        <select
                          value={newTx.weeklyDay}
                          onChange={(e) => setNewTx(prev => ({ ...prev, weeklyDay: e.target.value as any }))}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
                        >
                          {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map(day => (
                            <option key={day} value={day}>{day}-feira{day === 'Sábado' || day === 'Domingo' ? '' : ''}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-extrabold text-[#7A786B] uppercase block mb-1">
                          A partir de qual data passa a valer (Data Inicial)
                        </label>
                        <input
                          type="date"
                          value={newTx.recurrenceStartDate || ''}
                          onChange={(e) => setNewTx(prev => ({ ...prev, recurrenceStartDate: e.target.value }))}
                          className="w-full bg-white border border-[#D9D7CE] rounded-lg py-1.5 px-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
                        />
                        <span className="text-[10px] text-[#7A786B] block mt-0.5 leading-tight">
                          Os lançamentos serão programados a cada {newTx.weeklyDay || 'Segunda'} a partir desta data.
                        </span>
                      </div>

                      {newTx.type === 'despesa' && (
                        <div>
                          <label className="text-[10px] font-extrabold text-[#7A786B] uppercase block mb-1">
                            Número de Semanas / Ocorrências (Opcional)
                          </label>
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="number"
                              min="2"
                              max="120"
                              placeholder="Ex: 4"
                              value={newTx.installmentsCount || ''}
                              onChange={(e) => setNewTx(prev => ({ ...prev, installmentsCount: e.target.value }))}
                              className="w-24 bg-white border border-[#D9D7CE] rounded-lg py-1 px-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
                            />
                            <span className="text-[10px] text-[#7A786B] font-medium leading-tight">
                              deixe em branco para repetir semanalmente até o final do ano
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {newTx.recurrenceType !== 'semanal' && newTx.type === 'despesa' && (
                    <div className="pt-2 border-t border-[#D9D7CE]/40">
                      <label className="text-[10px] font-extrabold text-[#7A786B] uppercase block mb-1">
                        Número de Parcelas (Opcional)
                      </label>
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="number"
                          min="2"
                          max="120"
                          placeholder="Ex: 12"
                          value={newTx.installmentsCount || ''}
                          onChange={(e) => setNewTx(prev => ({ ...prev, installmentsCount: e.target.value }))}
                          className="w-24 bg-white border border-[#D9D7CE] rounded-lg py-1 px-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#7A8F7A]/20 focus:border-[#5A5A40] outline-none"
                        />
                        <span className="text-[10px] text-[#7A786B] font-medium leading-tight">
                          deixe em branco para recorrência contínua
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-[#D9D7CE] text-xs font-bold rounded-xl hover:bg-[#F5F4EF] text-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="px-5 py-2 bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Salvar Registro
            </button>
          </div>
        </form>
      )}

      {/* Caixa de Filtros Avançados */}
      <div className="bg-[#F2EFE8] p-4 rounded-xl border border-[#D9D7CE] flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#5A5A40] uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-[#5A5A40]" />
          <span>Filtros do Plano:</span>
        </div>

        {/* Tipo */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <span>Tipo:</span>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none"
          >
            <option value="Todos">Todos</option>
            <option value="receita">Receitas</option>
            <option value="despesa">Despesas</option>
          </select>
        </div>

        {/* Categoria */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 relative" ref={categoryDropdownRef}>
          <span>Categoria:</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsCategoryDropdownOpen(prev => !prev);
            }}
            className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none flex items-center justify-between gap-1.5 min-w-[130px] select-none hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="truncate max-w-[150px]">
              {filterCategories.length === 0
                ? 'Todas'
                : filterCategories.length === allCategoryNames.length && allCategoryNames.length > 0
                ? `Todas (${allCategoryNames.length})`
                : filterCategories.length === 1
                ? filterCategories[0]
                : `${filterCategories.length} selecionadas`}
            </span>
            <span className="text-[#8C8A7B]/70">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </button>

          {isCategoryDropdownOpen && (
            <div 
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-full left-0 mt-1 w-64 bg-white border border-[#D9D7CE] rounded-xl shadow-lg py-1.5 z-40 max-h-72 flex flex-col select-none animate-fadeIn"
            >
              {/* Header com Selecionar Tudo e Limpar */}
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#F2EFE8] bg-[#F2EFE8]/40 pb-2 mb-1">
                <div 
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (areAllCategoriesSelected) {
                      setFilterCategories([]);
                    } else {
                      setFilterCategories([...allCategoryNames]);
                    }
                  }}
                  className="flex items-center gap-2 cursor-pointer font-semibold text-xs text-slate-800 hover:text-[#5A5A40] transition-colors"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    areAllCategoriesSelected 
                      ? 'bg-[#5A5A40] border-[#5A5A40] text-white' 
                      : filterCategories.length > 0 
                        ? 'bg-[#5A5A40]/10 border-[#5A5A40] text-[#5A5A40]' 
                        : 'bg-white border-[#D9D7CE]'
                  }`}>
                    {areAllCategoriesSelected ? (
                      <svg className="w-3 h-3 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : filterCategories.length > 0 ? (
                      <div className="w-2 h-0.5 bg-[#5A5A40] rounded" />
                    ) : null}
                  </div>
                  <span>Selecionar tudo</span>
                </div>
                {filterCategories.length > 0 && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFilterCategories([]);
                    }}
                    className="text-[11px] font-bold text-[#8C8A7B] hover:text-[#C1664A] transition-colors cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Lista de Categorias */}
              <div className="overflow-y-auto max-h-56 py-0.5">
                {allCategoryNames.length === 0 ? (
                  <div className="px-3 py-2 text-center text-xs text-slate-400">
                    Nenhuma categoria encontrada
                  </div>
                ) : (
                  allCategoryNames.map(catName => {
                    const isSelected = filterCategories.some(c => c.trim().toLowerCase() === catName.trim().toLowerCase());
                    return (
                      <div
                        key={catName}
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isSelected) {
                            setFilterCategories(prev => prev.filter(c => c.trim().toLowerCase() !== catName.trim().toLowerCase()));
                          } else {
                            setFilterCategories(prev => [...prev, catName]);
                          }
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-[#F2EFE8]/60 cursor-pointer transition-colors"
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'bg-[#5A5A40] border-[#5A5A40] text-white' : 'bg-white border-[#D9D7CE]'
                        }`}>
                          {isSelected && (
                            <svg className="w-3 h-3 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="truncate">{catName}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Subcategoria */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 relative" ref={subCategoryDropdownRef}>
          <span>Subcategoria:</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsSubCategoryDropdownOpen(prev => !prev);
            }}
            className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none flex items-center justify-between gap-1.5 min-w-[130px] select-none hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="truncate max-w-[150px]">
              {filterSubCategories.length === 0
                ? 'Todas'
                : filterSubCategories.length === allSubCategoryOptions.length && allSubCategoryOptions.length > 0
                ? `Todas (${allSubCategoryOptions.length})`
                : filterSubCategories.length === 1
                ? filterSubCategories[0]
                : `${filterSubCategories.length} selecionadas`}
            </span>
            <span className="text-[#8C8A7B]/70">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </button>

          {isSubCategoryDropdownOpen && (
            <div 
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-full left-0 mt-1 w-64 bg-white border border-[#D9D7CE] rounded-xl shadow-lg py-1.5 z-40 max-h-72 flex flex-col select-none animate-fadeIn"
            >
              {/* Header com Selecionar Tudo e Limpar */}
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#F2EFE8] bg-[#F2EFE8]/40 pb-2 mb-1">
                <div 
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (areAllSubCategoriesSelected) {
                      setFilterSubCategories([]);
                    } else {
                      setFilterSubCategories([...allSubCategoryOptions]);
                    }
                  }}
                  className="flex items-center gap-2 cursor-pointer font-semibold text-xs text-slate-800 hover:text-[#5A5A40] transition-colors"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    areAllSubCategoriesSelected 
                      ? 'bg-[#5A5A40] border-[#5A5A40] text-white' 
                      : filterSubCategories.length > 0 
                        ? 'bg-[#5A5A40]/10 border-[#5A5A40] text-[#5A5A40]' 
                        : 'bg-white border-[#D9D7CE]'
                  }`}>
                    {areAllSubCategoriesSelected ? (
                      <svg className="w-3 h-3 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : filterSubCategories.length > 0 ? (
                      <div className="w-2 h-0.5 bg-[#5A5A40] rounded" />
                    ) : null}
                  </div>
                  <span>Selecionar tudo</span>
                </div>
                {filterSubCategories.length > 0 && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFilterSubCategories([]);
                    }}
                    className="text-[11px] font-bold text-[#8C8A7B] hover:text-[#C1664A] transition-colors cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Lista de Subcategorias */}
              <div className="overflow-y-auto max-h-56 py-0.5">
                {allSubCategoryOptions.length === 0 ? (
                  <div className="px-3 py-2 text-center text-xs text-slate-400">
                    Nenhuma subcategoria disponível
                  </div>
                ) : (
                  allSubCategoryOptions.map(optName => {
                    const isSelected = filterSubCategories.some(s => s.trim().toLowerCase() === optName.trim().toLowerCase());
                    return (
                      <div
                        key={optName}
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isSelected) {
                            setFilterSubCategories(prev => prev.filter(x => x.trim().toLowerCase() !== optName.trim().toLowerCase()));
                          } else {
                            setFilterSubCategories(prev => [...prev, optName]);
                          }
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-[#F2EFE8]/60 cursor-pointer transition-colors"
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'bg-[#5A5A40] border-[#5A5A40] text-white' : 'bg-white border-[#D9D7CE]'
                        }`}>
                          {isSelected && (
                            <svg className="w-3 h-3 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="truncate">{optName}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Responsável */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <span>Responsável:</span>
          <select 
            value={filterAssignee} 
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none"
          >
            <option value="Todos">Todos</option>
            {assignees.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
            {!assignees.includes('Ambos') && <option value="Ambos">Ambos</option>}
          </select>
        </div>

        {/* Status */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 relative" ref={statusDropdownRef}>
          <span>Status:</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsStatusDropdownOpen(prev => !prev);
            }}
            className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none flex items-center justify-between gap-1.5 min-w-[120px] select-none hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="truncate max-w-[150px]">
              {filterStatuses.length === 0
                ? 'Todos'
                : filterStatuses.length === 1
                ? filterStatuses[0] === 'Planejado' ? 'Planejados' : filterStatuses[0] === 'Realizado' ? 'Realizados' : 'Em Atraso'
                : `${filterStatuses.length} selecionados`}
            </span>
            <span className="text-[#8C8A7B]/70">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </button>

          {isStatusDropdownOpen && (
            <div 
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-full left-0 mt-1 w-48 bg-white border border-[#D9D7CE] rounded-xl shadow-lg py-1.5 z-40 select-none animate-fadeIn"
            >
              <div 
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setFilterStatuses([]);
                }}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-[#F2EFE8]/50 cursor-pointer font-semibold border-b border-[#F2EFE8] pb-1.5 mb-1"
              >
                <div className="w-4 h-4 rounded border border-[#D9D7CE] flex items-center justify-center bg-white shrink-0">
                  {filterStatuses.length === 0 ? (
                    <div className="w-2 h-2 rounded bg-[#5A5A40]" />
                  ) : null}
                </div>
                <span>Todos</span>
              </div>

              {[
                { value: 'Planejado', label: 'Planejados' },
                { value: 'Realizado', label: 'Realizados' },
                { value: 'Atrasado', label: 'Em Atraso' }
              ].map(opt => {
                const isSelected = filterStatuses.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isSelected) {
                        setFilterStatuses(prev => prev.filter(x => x !== opt.value));
                      } else {
                        setFilterStatuses(prev => [...prev, opt.value]);
                      }
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-[#F2EFE8]/50 cursor-pointer"
                  >
                    <div className="w-4 h-4 rounded border border-[#D9D7CE] flex items-center justify-center bg-white shrink-0">
                      {isSelected ? (
                        <div className="w-2 h-2 rounded bg-[#5A5A40]" />
                      ) : null}
                    </div>
                    <span>{opt.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Filtrar por Valor */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <span>Valor:</span>
          <input 
            type="number"
            placeholder="Mín"
            value={filterMinAmount}
            onChange={(e) => setFilterMinAmount(e.target.value)}
            className="w-20 bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-850 outline-none placeholder:text-[#8C8A7B]/60 focus:border-[#5A5A40]"
          />
          <span className="text-[10px] text-slate-400">até</span>
          <input 
            type="number"
            placeholder="Máx"
            value={filterMaxAmount}
            onChange={(e) => setFilterMaxAmount(e.target.value)}
            className="w-20 bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-850 outline-none placeholder:text-[#8C8A7B]/60 focus:border-[#5A5A40]"
          />
        </div>

        {(filterCategories.length > 0 || filterSubCategories.length > 0 || filterAssignee !== 'Todos' || filterStatuses.length > 0 || filterType !== 'Todos' || searchTerm || filterMinAmount !== '' || filterMaxAmount !== '') && (
          <button 
            onClick={() => {
              setFilterCategories([]);
              setFilterSubCategories([]);
              setFilterAssignee('Todos');
              setFilterStatuses([]);
              setFilterType('Todos');
              setSearchTerm('');
              setFilterMinAmount('');
              setFilterMaxAmount('');
            }}
            className="text-[11px] font-extrabold text-[#C1664A] hover:underline"
          >
            Limpar Filtros
          </button>
        )}
      </div>

      {/* Bulk Action Panel for Multi-selection */}
      {selectedTxIds.length > 0 && (
        <div className="bg-[#7A8F7A]/15 border border-[#7A8F7A]/35 p-4 rounded-xl flex flex-wrap items-center gap-4 text-xs transition-all animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800 bg-[#7A8F7A]/20 px-2.5 py-1 rounded-lg">
              {selectedTxIds.length} Lançamentos selecionados
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={handleBulkDelete}
              className="bg-[#C1664A] hover:bg-rose-800 text-white font-black py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Excluir Selecionados
            </button>

            <button 
              onClick={() => handleBulkStatusChange('Realizado')}
              className="bg-emerald-600 hover:bg-emerald-800 text-white font-black py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Marcar Realizados
            </button>

            <button 
              onClick={() => handleBulkStatusChange('Planejado')}
              className="bg-slate-500 hover:bg-slate-700 text-white font-black py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Circle className="w-3.5 h-3.5" />
              Marcar Planejados
            </button>

            <div className="flex items-center gap-1 border-l border-[#D9D7CE] pl-3">
              <span className="text-[#8C8A7B] font-bold">Categoria:</span>
              <select 
                onChange={(e) => {
                  if (e.target.value) {
                    handleBulkCategoryChange(e.target.value);
                    e.target.value = "";
                  }
                }}
                className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 font-bold outline-none text-[#5A5A40] text-xs"
              >
                <option value="">-- Mover --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 border-l border-[#D9D7CE] pl-3">
              <span className="text-[#8C8A7B] font-bold">Responsável:</span>
              <select 
                onChange={(e) => {
                  if (e.target.value) {
                    handleBulkAssigneeChange(e.target.value);
                    e.target.value = "";
                  }
                }}
                className="bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 font-bold outline-none text-[#5A5A40] text-xs"
              >
                <option value="">-- Atribuir --</option>
                {assignees.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
                {!assignees.includes('Ambos') && <option value="Ambos">Ambos</option>}
              </select>
            </div>

            <button 
              onClick={() => setSelectedTxIds([])}
              className="text-[#7A786B] font-bold hover:underline py-1.5 px-2"
            >
              Cancelar Seleção
            </button>
          </div>
        </div>
      )}

      {/* Totalizadores de Filtrados */}
      <div className="bg-white p-4.5 rounded-[1.5rem] border border-[#EBE9E0] shadow-3xs flex flex-wrap items-center justify-between gap-4 animate-fadeIn">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-4 bg-[#5A5A40] rounded-sm"></span>
          <div>
            <span className="text-xs font-black uppercase text-[#5A5A40] tracking-wider block">Totalizador do Filtro</span>
            <span className="text-[10px] text-[#8C8A7B] font-bold block">{filteredTxs.length} lançamentos encontrados</span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="bg-[#F9F8F4] py-1.5 px-3 rounded-lg border border-[#EBE9E0] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-700"></span>
            <span className="text-[#8C8A7B] font-bold">Receitas:</span>
            <span className="font-mono font-black text-emerald-850">
              {formatMoney(filterSummary.receitas)}
            </span>
          </div>

          <div className="bg-[#F9F8F4] py-1.5 px-3 rounded-lg border border-[#EBE9E0] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#526352]"></span>
            <span className="text-[#8C8A7B] font-bold">Despesas Efetuadas:</span>
            <span className="font-mono font-black text-emerald-800">
              {formatMoney(filterSummary.despesasEfetuadas)}
            </span>
          </div>

          <div className="bg-[#F9F8F4] py-1.5 px-3 rounded-lg border border-[#EBE9E0] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#C1664A]"></span>
            <span className="text-[#8C8A7B] font-bold">Despesas Planejadas:</span>
            <span className="font-mono font-black text-[#C1664A]">
              {formatMoney(filterSummary.despesasPlanejadas)}
            </span>
          </div>

          <div className="bg-[#F9F8F4] py-1.5 px-3 rounded-lg border border-[#EBE9E0] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#8E3B30]"></span>
            <div>
              <span className="text-[#8C8A7B] font-bold block">Total Despesas:</span>
              <span className="text-[9px] text-[#A6A495] font-semibold block -mt-0.5">(Efetuadas + Planejadas)</span>
            </div>
            <span className="font-mono font-black text-[#8E3B30] ml-1">
              {formatMoney(filterSummary.despesasTotal)}
            </span>
          </div>

          <div className="bg-[#F2EFE8] py-1.5 px-4 rounded-lg border border-[#D9D7CE] flex items-center gap-2">
            <span className="text-[#5A5A40] font-black uppercase tracking-wider text-[10px]">Saldo do Filtro:</span>
            <span className={`font-mono font-black text-xs ${filterSummary.saldo >= 0 ? 'text-emerald-800' : 'text-rose-700'}`}>
              {formatMoney(filterSummary.saldo)}
            </span>
          </div>
        </div>
      </div>

      {/* Planilha de Contas Principal */}
      <div className="bg-white rounded-[2rem] border border-[#EBE9E0] shadow-sm overflow-hidden animate-fadeIn">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EBE9E0]/45 text-[#5A5A40] text-[10px] font-bold uppercase tracking-wider border-b border-[#EBE9E0]">
                <th className="py-3.5 px-4 w-12 text-center">
                  <input 
                    type="checkbox"
                    checked={selectedTxIds.length === filteredTxs.length && filteredTxs.length > 0}
                    onChange={handleToggleSelectAll}
                    className="rounded border-[#D9D7CE] text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4 cursor-pointer align-middle"
                    title="Selecionar todos os filtrados"
                  />
                </th>
                <th className="py-3.5 px-4 w-12 text-center">Status</th>
                <th className="py-3.5 px-4">Venc.</th>
                <th className="py-3.5 px-4">Descrição comercial</th>
                <th className="py-3.5 px-4">Categoria</th>
                <th className="py-3.5 px-4">Responsável</th>
                <th className="py-3.5 px-4 text-right">Valor</th>
                <th className="py-3.5 px-4 text-center">Recorrência</th>
                <th className="py-3.5 px-4 text-center w-28">Operações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F4EF] text-sm font-semibold select-none">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#8C8A7B]">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <span>Nenhuma conta localizada para os filtros selecionados.</span>
                  </td>
                </tr>
              ) : hasNoFilter ? (
                (() => {
                  const overdueTxs = filteredTxs.filter(t => t.status === 'Planejado' && isOverdue(t, selectedYear))
                    .sort((a, b) => parseInt(a.dueDate) - parseInt(b.dueDate));
                  const realizedTxs = filteredTxs.filter(t => t.status === 'Realizado')
                    .sort((a, b) => parseInt(a.dueDate) - parseInt(b.dueDate));
                  const plannedTxs = filteredTxs.filter(t => t.status === 'Planejado' && !isOverdue(t, selectedYear))
                    .sort((a, b) => parseInt(a.dueDate) - parseInt(b.dueDate));

                  return (
                    <>
                      {/* Grupo Em Atraso */}
                      <tr 
                        className="bg-rose-50/70 text-rose-950 font-black text-xs cursor-pointer select-none hover:bg-rose-100/70 border-y border-[#D9D7CE] transition-colors"
                        onClick={() => setCollapsedGroups(prev => ({ ...prev, overdue: !prev.overdue }))}
                      >
                        <td colSpan={9} className="py-3 px-4">
                          <button type="button" className="flex items-center gap-2 w-full outline-none text-left">
                            {collapsedGroups.overdue ? <ChevronRight className="w-4 h-4 text-rose-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-rose-600 shrink-0" />}
                            <span className="tracking-wide">EM ATRASO ({overdueTxs.length})</span>
                            <span className="text-[10px] text-rose-700 font-extrabold ml-auto font-mono bg-rose-100/50 px-2.5 py-0.5 rounded border border-rose-200/40">
                              Total: {formatMoney(overdueTxs.reduce((sum, tx) => sum + tx.amount, 0))}
                            </span>
                          </button>
                        </td>
                      </tr>
                      {!collapsedGroups.overdue && (
                        overdueTxs.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-4 text-center text-xs text-rose-800/60 bg-rose-50/10 italic">
                              Nenhum lançamento em atraso.
                            </td>
                          </tr>
                        ) : (
                          overdueTxs.map(t => renderRow(t))
                        )
                      )}

                      {/* Grupo Realizados */}
                      <tr 
                        className="bg-emerald-50/70 text-emerald-950 font-black text-xs cursor-pointer select-none hover:bg-emerald-100/70 border-y border-[#D9D7CE] transition-colors"
                        onClick={() => setCollapsedGroups(prev => ({ ...prev, realized: !prev.realized }))}
                      >
                        <td colSpan={9} className="py-3 px-4">
                          <button type="button" className="flex items-center gap-2 w-full outline-none text-left">
                            {collapsedGroups.realized ? <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-emerald-600 shrink-0" />}
                            <span className="tracking-wide">REALIZADOS ({realizedTxs.length})</span>
                            <span className="text-[10px] text-emerald-700 font-extrabold ml-auto font-mono bg-emerald-100/50 px-2.5 py-0.5 rounded border border-emerald-200/40">
                              Total: {formatMoney(realizedTxs.reduce((sum, tx) => sum + tx.amount, 0))}
                            </span>
                          </button>
                        </td>
                      </tr>
                      {!collapsedGroups.realized && (
                        realizedTxs.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-4 text-center text-xs text-emerald-800/60 bg-emerald-50/10 italic">
                              Nenhum lançamento realizado neste mês.
                            </td>
                          </tr>
                        ) : (
                          realizedTxs.map(t => renderRow(t))
                        )
                      )}

                      {/* Grupo Planejados */}
                      <tr 
                        className="bg-blue-50/50 text-blue-950 font-black text-xs cursor-pointer select-none hover:bg-blue-100/50 border-y border-[#D9D7CE] transition-colors"
                        onClick={() => setCollapsedGroups(prev => ({ ...prev, planned: !prev.planned }))}
                      >
                        <td colSpan={9} className="py-3 px-4">
                          <button type="button" className="flex items-center gap-2 w-full outline-none text-left">
                            {collapsedGroups.planned ? <ChevronRight className="w-4 h-4 text-blue-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-blue-600 shrink-0" />}
                            <span className="tracking-wide">PLANEJADOS ({plannedTxs.length})</span>
                            <span className="text-[10px] text-blue-700 font-extrabold ml-auto font-mono bg-blue-100/50 px-2.5 py-0.5 rounded border border-blue-200/40">
                              Total: {formatMoney(plannedTxs.reduce((sum, tx) => sum + tx.amount, 0))}
                            </span>
                          </button>
                        </td>
                      </tr>
                      {!collapsedGroups.planned && (
                        plannedTxs.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-4 text-center text-xs text-blue-800/60 bg-blue-50/10 italic">
                              Nenhum lançamento planejado pendente.
                            </td>
                          </tr>
                        ) : (
                          plannedTxs.map(t => renderRow(t))
                        )
                      )}
                    </>
                  );
                })()
              ) : (
                filteredTxs.map(t => renderRow(t))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* Custom Confirmation Modal */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-[2rem] max-w-md w-full border border-[#EBE9E0] shadow-2xl overflow-hidden p-6 relative animate-scaleIn">
            <h4 className="text-base font-serif font-black text-[#4A4A35] mb-2">{confirmModal.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">{confirmModal.message}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-[#D9D7CE] hover:bg-[#F2EFE8] text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 bg-[#C1664A] hover:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Recurring Deletion Modal */}
      {deleteRecurringModal.isOpen && deleteRecurringModal.tx && (() => {
        const tx = deleteRecurringModal.tx;
        const related = getRelatedRecurringTransactions(tx);
        const hasRelated = related.length > 0;
        
        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white rounded-[2rem] max-w-md w-full border border-[#EBE9E0] shadow-2xl overflow-hidden p-6 relative animate-scaleIn">
              <h4 className="text-base font-serif font-black text-[#4A4A35] mb-2">Excluir Lançamento Recorrente</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                O lançamento <strong className="text-slate-900 font-bold">"{tx.description}"</strong> é recorrente. 
                {hasRelated ? (
                  ` Foram encontradas mais ${related.length} parcelas/recorrências vinculadas.`
                ) : (
                  ` Não encontramos outras parcelas/recorrências ativas para este lançamento.`
                )}
              </p>
              
              <div className="flex flex-col gap-2.5 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    // Delete ALL related + the target transaction itself
                    const allIds = [tx.id, ...related.map(r => r.id)];
                    onDeleteTransaction(allIds);
                    setDeleteRecurringModal({ isOpen: false, tx: null });
                  }}
                  className="w-full text-left p-3.5 bg-rose-50 hover:bg-rose-100/80 border border-rose-200/50 rounded-2xl transition-all cursor-pointer group flex items-start gap-3"
                >
                  <div className="bg-rose-550/10 text-[#C1664A] p-1.5 rounded-lg shrink-0 mt-0.5 group-hover:bg-rose-550/20">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-rose-950 block">Excluir Todas as Parcelas</span>
                    <span className="text-[10px] text-rose-800/80 mt-0.5 block">
                      Exclui este lançamento e todas as outras {related.length} parcelas/recorrências vinculadas.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    // Delete ONLY this single transaction
                    onDeleteTransaction(tx.id);
                    setDeleteRecurringModal({ isOpen: false, tx: null });
                  }}
                  className="w-full text-left p-3.5 bg-slate-50 hover:bg-slate-100/85 border border-slate-200/50 rounded-2xl transition-all cursor-pointer group flex items-start gap-3"
                >
                  <div className="bg-slate-200 text-slate-600 p-1.5 rounded-lg shrink-0 mt-0.5 group-hover:bg-slate-300">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-950 block">Excluir Apenas Esta</span>
                    <span className="text-[10px] text-slate-700/80 mt-0.5 block">
                      Exclui apenas o lançamento deste mês e mantém as demais parcelas/recorrências intactas.
                    </span>
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteRecurringModal({ isOpen: false, tx: null })}
                  className="px-4 py-2 border border-[#D9D7CE] hover:bg-[#F2EFE8] text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Custom Recurring Amount Update Modal */}
      {updateRecurringAmountModal.isOpen && updateRecurringAmountModal.tx && updateRecurringAmountModal.updatedFields && (() => {
        const { tx, updatedFields, newAmount } = updateRecurringAmountModal;
        const futureRelated = getFutureRelatedRecurringTransactions(tx, transactions, selectedYear);
        const hasFuture = futureRelated.length > 0;

        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white rounded-[2rem] max-w-md w-full border border-[#EBE9E0] shadow-2xl overflow-hidden p-6 relative animate-scaleIn">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <h4 className="text-base font-serif font-black text-[#4A4A35]">Atualizar Valor Recorrente</h4>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                O lançamento <strong className="text-slate-900 font-bold">&quot;{tx.description}&quot;</strong> é recorrente e teve seu valor alterado de{' '}
                <span className="font-mono font-bold text-slate-700">{formatMoney(tx.amount)}</span> para{' '}
                <span className="font-mono font-black text-[#5A5A40]">{formatMoney(newAmount)}</span>.
              </p>

              <p className="text-[11px] text-[#7A786B] font-medium mb-4 bg-[#FAF9F5] border border-[#EBE9E0] rounded-xl px-3 py-2">
                {hasFuture
                  ? `Foram encontrados ${futureRelated.length} lançamento(s) futuro(s) vinculado(s) após ${tx.month}/${tx.year || selectedYear}.`
                  : `Não há lançamentos futuros cadastrados após ${tx.month}/${tx.year || selectedYear} para esta recorrência.`}
              </p>

              <div className="flex flex-col gap-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTransaction(tx.id, updatedFields, 'single');
                    setUpdateRecurringAmountModal({ isOpen: false, tx: null, updatedFields: null, newAmount: 0 });
                    setEditId(null);
                    setEditForm({});
                  }}
                  className="w-full text-left p-3.5 bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#D9D7CE] rounded-2xl transition-all cursor-pointer group flex items-start gap-3"
                >
                  <div className="bg-white text-[#5A5A40] border border-[#D9D7CE] p-1.5 rounded-lg shrink-0 mt-0.5">
                    <Edit2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 block">Apenas este lançamento</span>
                    <span className="text-[10px] text-slate-600 mt-0.5 block">
                      Atualiza somente o registro de {tx.month}/{tx.year || selectedYear} para {formatMoney(newAmount)}, mantendo os futuros com o valor anterior.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateTransaction(tx.id, updatedFields, 'future');
                    setUpdateRecurringAmountModal({ isOpen: false, tx: null, updatedFields: null, newAmount: 0 });
                    setEditId(null);
                    setEditForm({});
                  }}
                  className="w-full text-left p-3.5 bg-[#5A5A40]/8 hover:bg-[#5A5A40]/14 border border-[#5A5A40]/30 rounded-2xl transition-all cursor-pointer group flex items-start gap-3"
                >
                  <div className="bg-[#5A5A40] text-white p-1.5 rounded-lg shrink-0 mt-0.5">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-[#4A4A35] block">Este e todos os futuros</span>
                    <span className="text-[10px] text-[#5A5A40] mt-0.5 block">
                      {hasFuture
                        ? `Atualiza este lançamento e todos os ${futureRelated.length} lançamentos futuros para ${formatMoney(newAmount)}, sem alterar meses anteriores.`
                        : `Atualiza este lançamento para ${formatMoney(newAmount)} (nenhum lançamento futuro pendente encontrado).`}
                    </span>
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setUpdateRecurringAmountModal({ isOpen: false, tx: null, updatedFields: null, newAmount: 0 })}
                  className="px-4 py-2 border border-[#D9D7CE] hover:bg-[#F2EFE8] text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
