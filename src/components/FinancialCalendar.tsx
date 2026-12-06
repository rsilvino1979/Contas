import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { formatMoney } from '../utils';
import { CalendarDays, AlertCircle, CheckCircle, ChevronLeft, ChevronRight, Circle, Users } from 'lucide-react';

interface FinancialCalendarProps {
  selectedMonth: string;
  transactions: Transaction[];
  onToggleStatus: (id: string) => void;
}

export default function FinancialCalendar({
  selectedMonth,
  transactions,
  onToggleStatus,
}: FinancialCalendarProps) {
  
  // Highlighting day selection
  const [selectedDay, setSelectedDay] = useState<string | null>(() => {
    return String(new Date().getDate()).padStart(2, '0');
  });

  // Get current transactions for the selected month
  const monthTxs = useMemo(() => {
    return transactions.filter(t => t.month === selectedMonth);
  }, [transactions, selectedMonth]);

  // Aggregate bills by day of month (e.g. "01" to "31")
  const dayAggregates = useMemo(() => {
    const map: Record<string, { income: number; expense: number; list: Transaction[] }> = {};
    
    // Initialize 31 days
    for (let i = 1; i <= 31; i++) {
      const dStr = String(i).padStart(2, '0');
      map[dStr] = { income: 0, expense: 0, list: [] };
    }

    monthTxs.forEach(t => {
      const day = t.dueDate;
      if (map[day]) {
        if (t.type === 'receita') {
          map[day].income += t.amount;
        } else {
          map[day].expense += t.amount;
        }
        map[day].list.push(t);
      }
    });

    return map;
  }, [monthTxs]);

  // Current active details based on selected day inside the grid
  const dayDetails = useMemo(() => {
    if (!selectedDay || !dayAggregates[selectedDay]) return [];
    return dayAggregates[selectedDay].list;
  }, [selectedDay, dayAggregates]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="calendar-view">
      
      {/* Visual calendar grid of 31 days (Col 7) */}
      <div className="lg:col-span-7 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#5A5A40]" />
            Agenda Mensal de Vencimentos em {selectedMonth}
          </h3>
          <p className="text-xs text-[#8C8A7B]">
            Clique em qualquer dia do mês abaixo para verificar os vencimentos e as receitas programadas.
          </p>
        </div>

        {/* Calendar Grid Header (Mon, Tue, Wed...) - visual representation of 31 days */}
        <div className="grid grid-cols-7 gap-2.5 text-center text-[10px] font-extrabold text-[#8C8A7B] uppercase tracking-wider mb-2">
          <span>Dia</span>
          <span>Dia</span>
          <span>Dia</span>
          <span>Dia</span>
          <span>Dia</span>
          <span>Dia</span>
          <span>Dia</span>
        </div>

        <div className="grid grid-cols-7 gap-2.5">
          {Object.keys(dayAggregates).map(dayKey => {
            const data = dayAggregates[dayKey];
            const isSelected = selectedDay === dayKey;
            const hasIncome = data.income > 0;
            const hasExpense = data.expense > 0;
            const hasPendingExpense = data.list.some(t => t.type === 'despesa' && t.status === 'Planejado');

            return (
              <button
                key={dayKey}
                onClick={() => setSelectedDay(dayKey)}
                className={`flex flex-col items-center justify-between p-2.5 h-19 rounded-xl border focus:outline-none transition-all relative ${
                  isSelected 
                    ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-md ring-2 ring-[#5A5A40]/10 scale-102 z-10' 
                    : hasPendingExpense 
                      ? 'bg-[#C1664A]/5 text-slate-800 border-[#C1664A]/25 hover:bg-[#C1664A]/10' 
                      : 'bg-[#F9F8F4] text-[#4A4A35] border-[#EBE9E0] hover:bg-[#EBE9E0]/50'
                }`}
              >
                {/* Day label */}
                <span className={`text-xs font-black ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                  {dayKey}
                </span>

                {/* mini bullet dots representing cash triggers */}
                <div className="flex gap-1">
                  {hasIncome && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-[#7A8F7A]'}`} title="Receita prevista" />
                  )}
                  {hasExpense && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-300' : hasPendingExpense ? 'bg-[#C1664A]' : 'bg-slate-400'}`} title="Despesa" />
                  )}
                </div>

                {/* Small indicator text of total bills if applicable */}
                {data.list.length > 0 ? (
                  <span className={`text-[9px] font-black ${isSelected ? 'text-white/80' : 'text-[#5A5A40]'}`}>
                    {data.list.length} {data.list.length === 1 ? 'item' : 'itens'}
                  </span>
                ) : (
                  <span className="text-[9px] text-[#A8A695]">-</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day listings view (Col 5) */}
      <div className="lg:col-span-5 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col">
        <div className="mb-4">
          <h3 className="text-base font-serif font-bold text-[#4A4A35]">
            Compromissos do Dia {selectedDay} de {selectedMonth}
          </h3>
          <p className="text-xs text-[#8C8A7B]">Verifique os detalhes e altere a baixa operacional das contas familiares.</p>
        </div>

        <div className="space-y-3 flex-grow overflow-y-auto max-h-[380px] pr-1">
          {dayDetails.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 text-[#A8A695] gap-2">
              <span className="text-3xl">☕</span>
              <span className="text-xs font-bold font-semibold uppercase">Nenhum compromisso financeiro</span>
              <p className="text-xs max-w-xs block">Não há contas ou salários cadastrados para vencer no dia {selectedDay}.</p>
            </div>
          ) : (
            dayDetails.map(t => (
              <div 
                key={t.id} 
                className={`p-4 rounded-xl border flex flex-col gap-2.5 transition-colors ${
                  t.status === 'Realizado' 
                    ? 'bg-emerald-50/25 border-emerald-500/20 text-emerald-800' 
                    : t.type === 'receita' 
                      ? 'bg-[#7A8F7A]/10 border-[#7A8F7A]/35 text-[#4A4A35]' 
                      : 'bg-[#C1664A]/10 border-[#C1664A]/25 text-[#4A4A35]'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`font-bold block leading-snug ${t.status === 'Realizado' ? 'line-through' : 'text-[#4A4A35] text-sm'}`}>
                      {t.description}
                    </span>
                    <span className="text-[10px] text-[#8C8A7B] font-bold uppercase">{t.category}</span>
                  </div>

                  <span className={`font-bold font-mono text-sm ${t.type === 'receita' ? 'text-[#526352]' : 'text-[#C1664A]'}`}>
                    {formatMoney(t.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#EBE9E0]/50 pt-2.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Users className="w-3.5 h-3.5" />
                    <span>Responsável: <strong>{t.assignee}</strong></span>
                  </div>

                  <button 
                    onClick={() => onToggleStatus(t.id)}
                    className={`font-semibold text-xs py-1 px-2.5 rounded-lg flex items-center gap-1 border transition-all ${
                      t.status === 'Realizado' 
                        ? 'bg-[#7A8F7A]/20 border-[#7A8F7A]/40 text-[#526352]' 
                        : 'bg-white border-[#D9D7CE] text-slate-700 hover:bg-[#F9F8F4]'
                    }`}
                  >
                    {t.status === 'Realizado' ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-[#526352]" />
                        Pago
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5 text-slate-400" />
                        Dar Baixa
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer dynamic summary of selected day */}
        {dayDetails.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#EBE9E0] text-xs text-[#8C8A7B] flex justify-between items-center font-semibold">
            <span>Balanco previsto do dia:</span>
            <span className={`font-mono font-bold ${
              dayDetails.reduce((sum, t) => sum + (t.type === 'receita' ? t.amount : -t.amount), 0) >= 0 
                ? 'text-[#526352]' 
                : 'text-[#C1664A]'
            }`}>
              {formatMoney(dayDetails.reduce((sum, t) => sum + (t.type === 'receita' ? t.amount : -t.amount), 0))}
            </span>
          </div>
        )}

      </div>

    </div>
  );
}
