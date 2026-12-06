import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend as RechartsLegend 
} from 'recharts';
import { Transaction, Category } from '../types';
import { MONTHS } from '../mockData';
import { formatMoney } from '../utils';
import { CalendarDays, Clock, Filter, Layers, Sparkles } from 'lucide-react';

interface HistoricalTrendChartProps {
  transactions: Transaction[];
  categories: Category[];
}

export default function HistoricalTrendChart({ transactions, categories }: HistoricalTrendChartProps) {
  // States for historical dynamic trend chart
  const [trendStartMonth, setTrendStartMonth] = useState<string>('Janeiro');
  const [trendEndMonth, setTrendEndMonth] = useState<string>('Dezembro');
  const [trendSelectedCategories, setTrendSelectedCategories] = useState<string[]>([]);
  const [trendSelectedSubcategories, setTrendSelectedSubcategories] = useState<string[]>([]);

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

  const summaryStats = useMemo(() => {
    const totalGeral = trendChartData.reduce((sum, item) => sum + item.Total, 0);
    const totalPagas = trendChartData.reduce((sum, item) => sum + item.Pagas, 0);
    const totalNaoPagas = trendChartData.reduce((sum, item) => sum + item['Não Pagas'], 0);
    const totalItens = trendChartData.reduce((sum, item) => sum + item.Quantidade, 0);
    const mediaMes = trendChartData.length > 0 ? totalGeral / trendChartData.length : 0;

    return {
      totalGeral,
      totalPagas,
      totalNaoPagas,
      totalItens,
      mediaMes
    };
  }, [trendChartData]);

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm mb-6" id="dynamic-historical-trend">
      <div className="border-b border-[#F5F4EF] pb-4 mb-5">
        <span className="bg-[#C1664A]/10 text-[#C1664A] text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
          Filtro de Análise Dinâmica
        </span>
        <h3 className="text-lg font-serif font-bold text-[#4A4A35] mt-1.5 flex items-center gap-2">
          <span className="p-1 rounded-lg bg-[#C1664A]/10 text-[#C1664A]">
            <CalendarDays className="w-4 h-4" />
          </span>
          Histórico Temporal Dinâmico de Despesas
        </h3>
        <p className="text-xs text-[#8C8A7B] mt-0.5">
          Defina o período, selecione as categorias e subcategorias e visualize tendências financeiras históricas.
        </p>
      </div>

      {/* Filtros de seleção */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
        {/* Seleção do Período */}
        <div className="md:col-span-4 bg-[#FAF9F5] p-4 rounded-2xl border border-[#EDECDF] space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#5A5A40] flex items-center gap-1.5 mb-3">
              <Clock className="w-3.5 h-3.5" />
              Definição de Período
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] uppercase font-black text-[#8C8A7B] block mb-1">Mês Inicial</label>
                <select
                  value={trendStartMonth}
                  onChange={(e) => setTrendStartMonth(e.target.value)}
                  className="w-full bg-white border border-[#D9D7CE] rounded-xl px-2 py-1.5 text-xs font-bold text-[#5A5A40] outline-none focus:border-[#C1664A]"
                >
                  {MONTHS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[9px] uppercase font-black text-[#8C8A7B] block mb-1">Mês Final</label>
                <select
                  value={trendEndMonth}
                  onChange={(e) => setTrendEndMonth(e.target.value)}
                  className="w-full bg-white border border-[#D9D7CE] rounded-xl px-2 py-1.5 text-xs font-bold text-[#5A5A40] outline-none focus:border-[#C1664A]"
                >
                  {MONTHS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-[#8C8A7B] italic mt-3 pt-2 border-t border-[#EDECDF]/50">
            Avaliando dados de <strong className="text-[#5A5A40] font-black">{trendStartMonth}</strong> a <strong className="text-[#5A5A40] font-black">{trendEndMonth}</strong> ({trendOrderedMonths.length} meses).
          </div>
        </div>

        {/* Seleção de Categorias */}
        <div className="md:col-span-4 bg-[#FAF9F5] p-4 rounded-2xl border border-[#EDECDF] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#5A5A40] flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                Categorias
              </h4>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTrendSelectedCategories([])}
                  className="text-[9px] font-bold text-[#C1664A] hover:underline cursor-pointer"
                >
                  Limpar
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setTrendSelectedCategories(categories.filter(c => c.type === 'despesa').map(c => c.name))}
                  className="text-[9px] font-bold text-[#C1664A] hover:underline cursor-pointer"
                >
                  Todas
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
              {categories.filter(c => c.type === 'despesa').map(c => {
                const isSelected = trendSelectedCategories.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setTrendSelectedCategories(trendSelectedCategories.filter(name => name !== c.name));
                      } else {
                        setTrendSelectedCategories([...trendSelectedCategories, c.name]);
                      }
                      setTrendSelectedSubcategories([]);
                    }}
                    className={`px-2 py-1.5 text-[10px] font-bold rounded-lg border text-left flex items-center gap-1.5 transition-all truncate cursor-pointer ${
                      isSelected 
                        ? 'bg-white border-[#C1664A] text-[#C1664A] shadow-3xs font-black' 
                        : 'bg-white/50 border-[#EBE9E0] text-slate-600 hover:bg-white hover:border-[#D9D7CE]'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <p className="text-[9px] text-[#8C8A7B] mt-1 pt-1.5 border-t border-[#EDECDF]/50">
            {trendSelectedCategories.length === 0 
              ? 'Todas as categorias de despesa.' 
              : `${trendSelectedCategories.length} selecionadas.`}
          </p>
        </div>

        {/* Seleção de Subcategorias */}
        <div className="md:col-span-4 bg-[#FAF9F5] p-4 rounded-2xl border border-[#EDECDF] space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#5A5A40] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Subcategorias
              </h4>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTrendSelectedSubcategories([])}
                  className="text-[9px] font-bold text-[#C1664A] hover:underline cursor-pointer"
                >
                  Limpar
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setTrendSelectedSubcategories(trendAvailableSubcategories)}
                  className="text-[9px] font-bold text-[#C1664A] hover:underline cursor-pointer"
                >
                  Todas
                </button>
              </div>
            </div>

            {trendAvailableSubcategories.length === 0 ? (
              <div className="py-6 text-center text-[10px] text-[#8C8A7B] italic">
                Selecione categorias ao lado primeiro.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {trendAvailableSubcategories.map(subName => {
                  const isSelected = trendSelectedSubcategories.includes(subName);
                  return (
                    <button
                      key={subName}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setTrendSelectedSubcategories(trendSelectedSubcategories.filter(name => name !== subName));
                        } else {
                          setTrendSelectedSubcategories([...trendSelectedSubcategories, subName]);
                        }
                      }}
                      className={`px-2 py-1.5 text-[10px] font-bold rounded-lg border text-left flex items-center gap-1.5 transition-all truncate cursor-pointer ${
                        isSelected 
                          ? 'bg-white border-[#C1664A] text-[#C1664A] shadow-3xs font-black' 
                          : 'bg-white/50 border-[#EBE9E0] text-slate-600 hover:bg-white hover:border-[#D9D7CE]'
                      }`}
                    >
                      <span className="truncate">{subName}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[9px] text-[#8C8A7B] mt-1 pt-1.5 border-t border-[#EDECDF]/50">
            {trendSelectedSubcategories.length === 0 
              ? 'Todas as subcategorias.' 
              : `${trendSelectedSubcategories.length} selecionadas.`}
          </p>
        </div>
      </div>

      {/* Visualização de Gráfico e Resumo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recharts Chart - Spans 8 */}
        <div className="lg:col-span-8 bg-[#FAF9F5]/40 p-4 rounded-2xl border border-[#EDECDF] h-80 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black uppercase text-[#8C8A7B] tracking-wider">Histórico de Gastos por Período</span>
            <span className="text-[9.5px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-150 font-mono font-bold">
              Eixo do Tempo: Ativo
            </span>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPagas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C1664A" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#C1664A" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorNaoPagas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8C8A7B" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8C8A7B" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5F4EF" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 700, fill: '#5A5A40' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(val) => `R$${val}`} tick={{ fontSize: 9, fontWeight: 600, fill: '#8C8A7B' }} axisLine={false} tickLine={false} />
                <RechartsTooltip
                  formatter={(value: any) => [formatMoney(Number(value)), '']}
                  contentStyle={{ backgroundColor: '#1F2937', color: '#fff', borderRadius: '1rem', border: 'none', fontSize: '11px' }}
                />
                <RechartsLegend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="Pagas" stroke="#C1664A" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPagas)" name="Despesas Pagas (Realizadas)" />
                <Area type="monotone" dataKey="Não Pagas" stroke="#8C8A7B" strokeWidth={2} fillOpacity={1} fill="url(#colorNaoPagas)" name="Despesas Planejadas (A pagar)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resumo e CX Financeiro - Spans 4 */}
        <div className="lg:col-span-4 bg-[#FAF9F5] p-5 rounded-2xl border border-[#EDECDF] flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[9px] font-black uppercase tracking-wider text-[#8C8A7B] block">Insights de Tendência</span>
              <h4 className="text-sm font-black text-slate-800 mt-1">Métricas Consolidadas no Período</h4>
            </div>

            <div className="space-y-2.5">
              <div className="bg-white p-3 rounded-xl border border-[#EDECDF] flex justify-between items-center text-xs">
                <div>
                  <span className="text-[8.5px] text-[#8C8A7B] font-extrabold uppercase block">Volume Total do Período</span>
                  <strong className="text-sm font-black text-slate-800 font-mono">{formatMoney(summaryStats.totalGeral)}</strong>
                </div>
                <span className="text-[10px] bg-[#C1664A]/10 text-[#C1664A] font-bold px-2 py-0.5 rounded">
                  {summaryStats.totalItens} itens
                </span>
              </div>

              <div className="bg-white p-3 rounded-xl border border-[#EDECDF] flex justify-between items-center text-xs">
                <div>
                  <span className="text-[8.5px] text-[#8C8A7B] font-extrabold uppercase block">Média Mensal no Intervalo</span>
                  <strong className="text-sm font-black text-[#5A5A40] font-mono">{formatMoney(summaryStats.mediaMes)}</strong>
                </div>
                <span className="text-[9px] text-[#8C8A7B] font-bold">
                  / mês
                </span>
              </div>

              <div className="bg-white p-3 rounded-xl border border-[#EDECDF] space-y-1 text-xs">
                <span className="text-[8.5px] text-[#8C8A7B] font-extrabold uppercase block">Distribuição de Status</span>
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-emerald-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Pagas:
                  </span>
                  <span className="font-mono text-slate-800">{formatMoney(summaryStats.totalPagas)} ({summaryStats.totalGeral > 0 ? Math.round((summaryStats.totalPagas/summaryStats.totalGeral)*100) : 0}%)</span>
                </div>
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    A pagar:
                  </span>
                  <span className="font-mono text-slate-800">{formatMoney(summaryStats.totalNaoPagas)} ({summaryStats.totalGeral > 0 ? Math.round((summaryStats.totalNaoPagas/summaryStats.totalGeral)*100) : 0}%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EDECDF] text-[10px] text-slate-600 leading-relaxed flex gap-2">
            <Sparkles className="w-4 h-4 text-[#C1664A] shrink-0" />
            <span>
              <strong>Dica CX Analytics:</strong> Essa ferramenta reflete variações sazonais. Compare as médias de consumo para planejar com maestria o fluxo de caixa do casal!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
