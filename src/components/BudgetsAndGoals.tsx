import React, { useState, useMemo } from 'react';
import { Category, FinancialGoal, Transaction, ModuleSettings } from '../types';
import { DEFAULT_MODULE_SETTINGS } from '../mockData';
import { formatMoney } from '../utils';
import { Target, AlertTriangle, Coins, Plus, Trash2, Milestone, Calendar, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

interface BudgetsAndGoalsProps {
  selectedMonth: string;
  categories: Category[];
  goals: FinancialGoal[];
  transactions: Transaction[];
  onUpdateCategoryLimit: (categoryId: string, limit: number) => void;
  onAddGoal: (goal: Omit<FinancialGoal, 'id'>) => void;
  onUpdateGoalContribution: (goalId: string, diff: number) => void;
  onDeleteGoal: (goalId: string) => void;
  moduleSettings?: ModuleSettings;
}

export default function BudgetsAndGoals({
  selectedMonth,
  categories,
  goals,
  transactions,
  onUpdateCategoryLimit,
  onAddGoal,
  onUpdateGoalContribution,
  onDeleteGoal,
  moduleSettings = DEFAULT_MODULE_SETTINGS,
}: BudgetsAndGoalsProps) {

  // Category limits editing states
  const [editingLimitId, setEditingLimitId] = useState<string | null>(null);
  const [tempLimit, setTempLimit] = useState('');

  // Add Goal States
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    target: '',
    current: '',
    category: 'Segurança',
    deadline: '',
  });

  // Goal Contribution Popups
  const [contributionId, setContributionId] = useState<string | null>(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [contributionType, setContributionType] = useState<'deposit' | 'withdraw'>('deposit');

  // Compute expenses grouped by category for the current selected month
  const categoryExpenses = useMemo(() => {
    const expenses = transactions.filter(t => t.month === selectedMonth && t.type === 'despesa');
    const totals: Record<string, number> = {};
    
    expenses.forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });
    
    return totals;
  }, [transactions, selectedMonth]);

  // Overall category list filtered to show only 'despesas'
  const expenseCategories = useMemo(() => {
    return categories.filter(c => c.type === 'despesa');
  }, [categories]);

  const handleSaveCategoryLimit = (id: string) => {
    const val = parseFloat(tempLimit);
    if (isNaN(val) || val < 0) {
      alert("Informe um limite numérico maior ou igual a zero.");
      return;
    }
    onUpdateCategoryLimit(id, val);
    setEditingLimitId(null);
  };

  const handleStartEditingLimit = (c: Category) => {
    setEditingLimitId(c.id);
    setTempLimit(String(c.limit));
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.title || !newGoal.target || isNaN(parseFloat(newGoal.target))) {
      alert("Preencha o título e o valor alvo da meta financeira.");
      return;
    }

    const startAmt = parseFloat(newGoal.current) || 0;
    onAddGoal({
      title: newGoal.title,
      target: parseFloat(newGoal.target),
      current: startAmt,
      category: newGoal.category,
      deadline: newGoal.deadline || 'Indefinido',
    });

    setNewGoal({
      title: '',
      target: '',
      current: '',
      category: 'Segurança',
      deadline: '',
    });
    setShowAddGoal(false);
  };

  const handleApplyContribution = (goalId: string) => {
    const val = parseFloat(contributionAmount);
    if (isNaN(val) || val <= 0) {
      alert("Digite um valor numérico válido.");
      return;
    }

    const multiplier = contributionType === 'deposit' ? 1 : -1;
    onUpdateGoalContribution(goalId, val * multiplier);
    setContributionId(null);
    setContributionAmount('');
  };

  const showLimits = moduleSettings.budgetsCategoryLimits;
  const showGoals = moduleSettings.budgetsGoals;

  if (!showLimits && !showGoals) {
    return (
      <div className="bg-white p-12 rounded-[2rem] border border-[#EBE9E0] text-center max-w-xl mx-auto space-y-3 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-[#5A5A40]/10 text-[#5A5A40] mx-auto flex items-center justify-center">
          <Target className="w-6 h-6" />
        </div>
        <h3 className="text-base font-serif font-bold text-[#4A4A35]">
          Módulos de Limites e Metas Ocultos
        </h3>
        <p className="text-xs text-[#8C8A7B]">
          Os cartões de limites por categoria e metas de poupança estão desativados nas configurações de módulos do administrador.
        </p>
      </div>
    );
  }

  const limitsColSpan = showLimits && showGoals ? 'lg:col-span-7' : 'lg:col-span-12';
  const goalsColSpan = showLimits && showGoals ? 'lg:col-span-5' : 'lg:col-span-12';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="budgets-goals-view">
      
      {/* 1. Categorias & Orçamentos Mensais */}
      {showLimits && (
      <div className={`${limitsColSpan} bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col`}>
        <div className="mb-4">
          <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
            <Target className="w-5 h-5 text-[#5A5A40]" />
            Limites de Orçamentos por Categoria ({selectedMonth})
          </h3>
          <p className="text-xs text-[#8C8A7B]">
            Acompanhe o planejado vs. realizado de contas por categoria de gastos com alertas inteligentes.
          </p>
        </div>

        <div className="space-y-4 flex-grow">
          {expenseCategories.map(c => {
            const spent = categoryExpenses[c.name] || 0;
            const limit = c.limit;
            const percent = limit > 0 ? (spent / limit) * 100 : 0;
            
            // Limit warning status colors
            let barColor = 'bg-[#7A8F7A]';
            let textColor = 'text-[#526352]';
            let progressBg = 'bg-[#7A8F7A]/10';
            
            if (percent >= 100) {
              barColor = 'bg-[#C1664A]';
              textColor = 'text-[#C1664A]';
              progressBg = 'bg-[#C1664A]/10';
            } else if (percent >= 80) {
              barColor = 'bg-amber-500';
              textColor = 'text-amber-800';
              progressBg = 'bg-amber-50';
            }

            const isEditing = editingLimitId === c.id;

            return (
              <div key={c.id} className="p-4 rounded-xl border border-[#F5F4EF] hover:border-[#D9D7CE] bg-[#F9F8F4]/30 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-bold text-slate-800 text-sm">{c.name}</span>
                    <span className="text-[10px] text-[#8C8A7B] block">mês de {selectedMonth}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <div className="flex gap-1.5 items-center">
                        <span className="text-xs text-[#8C8A7B]">R$</span>
                        <input 
                          type="number" 
                          value={tempLimit} 
                          onChange={(e) => setTempLimit(e.target.value)}
                          className="w-20 border border-[#D9D7CE] rounded px-1.5 py-0.5 text-xs text-right font-bold outline-none focus:border-[#5A5A40]"
                        />
                        <button 
                          onClick={() => handleSaveCategoryLimit(c.id)}
                          className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white text-[10px] font-bold px-2 py-1 rounded"
                        >
                          Salvar
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[#8C8A7B] font-semibold">Teto {formatMoney(limit)}</span>
                        <button 
                          onClick={() => handleStartEditingLimit(c)}
                          className="text-[10px] text-[#5A5A40] hover:text-[#4A4A33] hover:underline font-bold"
                        >
                          Alterar
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress calculation bar */}
                <div className="space-y-1.5">
                  <div className="w-full bg-[#F5F4EF] h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8C8A7B]">Gasto Atual {formatMoney(spent)}</span>
                    <span className={`font-bold ${textColor}`}>
                      {percent.toFixed(0)}% do limite
                    </span>
                  </div>
                </div>

                {/* Intelligent advice triggers */}
                {percent >= 100 && (
                  <div className="mt-2.5 px-3 py-1.5 bg-rose-50 text-[11px] text-rose-700 font-medium rounded-lg border border-rose-100 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>ALERTA: O orçamento familiar desta categoria estourou em {formatMoney(spent - limit)}</span>
                  </div>
                )}
                {percent >= 80 && percent < 100 && (
                  <div className="mt-2.5 px-3 py-1.5 bg-amber-50 text-[11px] text-[#A6701E] font-medium rounded-lg border border-amber-100 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>CUIDADO: Beirando limite do rateio. Tente moderar compras não essenciais.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* 2. Metas de Poupança Familiar */}
      {showGoals && (
      <div className={`${goalsColSpan} space-y-6`}>
        
        {/* Lista de Metas da Família */}
        <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
                <Milestone className="w-5 h-5 text-[#5A5A40]" />
                Desejos & Metas Compartilhadas
              </h3>
              <p className="text-xs text-[#8C8A7B]">Economias conjuntas para realizar projetos futuros.</p>
            </div>
            
            <button 
              onClick={() => setShowAddGoal(!showAddGoal)}
              className="bg-[#5A5A40]/10 hover:bg-[#5A5A40]/15 text-[#5A5A40] font-bold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all border border-[#5A5A40]/20"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar
            </button>
          </div>

          <div className="space-y-4 flex-grow">
            
            {showAddGoal && (
              <form onSubmit={handleCreateGoal} className="bg-[#F9F8F4] p-5 rounded-2xl border border-[#D9D7CE] text-xs space-y-3 mb-2 relative animate-fadeIn">
                <button 
                  type="button" 
                  onClick={() => setShowAddGoal(false)} 
                  className="absolute right-2 top-2 p-1 text-[#8C8A7B] hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <h4 className="font-serif font-bold text-[#4A4A35] uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#C1664A]" />
                  Nova Meta Familiar
                </h4>

                <div>
                  <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-0.5">Título do Sonho</label>
                  <input 
                    type="text" 
                    placeholder="Ex. Viagem Europa, Entrada Apartamento..."
                    value={newGoal.title}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-0.5 font-bold">Valor Alvo (R$)</label>
                    <input 
                      type="number" 
                      placeholder="15000"
                      value={newGoal.target}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-0.5 font-bold">Valor Guardado (R$)</label>
                    <input 
                      type="number" 
                      placeholder="500"
                      value={newGoal.current}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, current: e.target.value }))}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-0.5">Prazo Estimado</label>
                    <input 
                      type="text" 
                      placeholder="Ex. Outubro 2026"
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-[#5A5A40]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#7A786B] uppercase mb-0.5">Propósito / Categoria</label>
                    <select 
                      value={newGoal.category}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-white border border-[#D9D7CE] rounded-lg px-2 text-xs font-semibold h-[29px] outline-none focus:border-[#5A5A40]"
                    >
                      <option value="Segurança">Segurança / Reserva</option>
                      <option value="Lazer">Lazer / Viagem</option>
                      <option value="Patrimônio">Aquisicão Patrimônio</option>
                      <option value="Outros">Outras Metas</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button 
                    type="button" 
                    onClick={() => setShowAddGoal(false)} 
                    className="border border-[#D9D7CE] px-3 py-1 bg-white rounded-lg font-bold"
                  >
                    Recusar
                  </button>
                  <button 
                    type="submit" 
                    className="bg-[#5A5A40] hover:bg-[#4A4A33] text-white font-bold px-3 py-1 rounded-lg"
                  >
                    Cadastrar Meta
                  </button>
                </div>
              </form>
            )}

            {goals.map(g => {
              const pct = g.target > 0 ? (g.current / g.target) * 100 : 0;
              const isContributing = contributionId === g.id;

              return (
                <div key={g.id} className="p-4 rounded-xl border border-[#F5F4EF] bg-[#F9F8F4]/55 relative group">
                  
                  {/* Absolute delete button */}
                  <button 
                    onClick={() => onDeleteGoal(g.id)}
                    className="opacity-0 group-hover:opacity-100 absolute right-2 top-2 p-1 text-[#8C8A7B] hover:text-[#C1664A] transition-all rounded"
                    title="Excluir Meta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex justify-between items-start mb-1 pr-6">
                    <div>
                      <span className="font-bold text-slate-800 text-sm block leading-tight">{g.title}</span>
                      <span className="text-[10px] text-[#5A5A40] font-bold uppercase">{g.category}</span>
                    </div>
                    <span className="text-xs text-[#8C8A7B] font-semibold">{g.deadline}</span>
                  </div>

                  {/* Progress target */}
                  <div className="space-y-1 mt-2.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>{formatMoney(g.current)} guardado</span>
                      <span>Alvo: {formatMoney(g.target)}</span>
                    </div>
                    
                    <div className="w-full bg-[#EBE9E0]/50 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#7A8F7A] rounded-full transition-all duration-500 bg-gradient-to-r from-[#7A8F7A] to-[#5A5A40]"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center pt-0.5 text-[10px] text-[#8C8A7B] font-bold uppercase">
                      <span>Progresso da meta</span>
                      <span className="text-[#5A5A40]">{pct.toFixed(0)}% completo</span>
                    </div>
                  </div>

                  {/* Contribution options drawer */}
                  <div className="mt-3 pt-3 border-t border-[#F5F4EF] flex items-center justify-between">
                    {isContributing ? (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs w-full">
                        <select 
                          value={contributionType} 
                          onChange={(e) => setContributionType(e.target.value as any)}
                          className="bg-white border rounded p-1 text-[11px] font-semibold"
                        >
                          <option value="deposit">Guardar (R$)</option>
                          <option value="withdraw">Resgatar (R$)</option>
                        </select>
                        <input 
                          type="number"
                          placeholder="0,00"
                          value={contributionAmount}
                          onChange={(e) => setContributionAmount(e.target.value)}
                          className="w-16 border rounded p-1 text-[11px] font-semibold text-right"
                        />
                        <button 
                          onClick={() => handleApplyContribution(g.id)}
                          className="bg-[#5A5A40] text-white px-2 py-1 rounded text-[10px] font-bold"
                        >
                          Ok
                        </button>
                        <button 
                          onClick={() => setContributionId(null)}
                          className="text-slate-400 text-[10px]"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setContributionId(g.id);
                          setContributionType('deposit');
                        }}
                        className="text-[11px] text-[#5A5A40] hover:text-[#4A4A33] font-bold flex items-center gap-1 hover:underline"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        Alocar ou Sacar fundos de meta
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>
      )}

    </div>
  );
}

// Inline temporary close icon utility
function X({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
