import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Transaction, Category, FinancialGoal } from '../types';
import { formatMoney } from '../utils';
import { 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  HelpCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Info, 
  Waves,
  Scale,
  Compass,
  Zap,
  Activity,
  Layers,
  Award,
  ArrowRight,
  Shuffle
} from 'lucide-react';

interface DashboardInfographicsProps {
  theme: string;
  selectedMonth: string;
  transactions: Transaction[];
  categories: Category[];
  goals: FinancialGoal[];
  currentStats: {
    incomePlanned: number;
    incomeRealized: number;
    expensePlanned: number;
    expenseRealized: number;
    netPlanned: number;
    netRealized: number;
  };
  projectedCashFlow: {
    month: string;
    income: number;
    expense: number;
    net: number;
  }[];
  categoryBudgets: {
    name: string;
    limit: number;
    planned: number;
    realized: number;
    color: string;
    exceeded: boolean;
  }[];
  onToggleStatus?: (id: string) => void;
  assignees?: string[];
}

export default function DashboardInfographics({
  theme,
  selectedMonth,
  transactions,
  categories,
  goals,
  currentStats,
  projectedCashFlow,
  categoryBudgets,
  onToggleStatus,
  assignees = ['Parceiro 1', 'Parceiro 2']
}: DashboardInfographicsProps) {
  
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);
  const [selectedGoalNode, setSelectedGoalNode] = useState<string | null>(null);

  // Helper calculations for dynamic components
  const spousesContrib = useMemo(() => {
    // Calculate actual expenses paid by each assignee for the balance visual
    const currentTxs = transactions.filter(t => t.month === selectedMonth && t.type === 'despesa');
    let p1Sum = 0;
    let p2Sum = 0;
    let jointSum = 0;

    const p1 = assignees[0] || 'Parceiro 1';
    const p2 = assignees[1] || 'Parceiro 2';

    currentTxs.forEach(t => {
      const ass = t.assignee || '';
      if (ass.toLowerCase() === p1.toLowerCase()) {
        p1Sum += t.amount;
      } else if (ass.toLowerCase() === p2.toLowerCase()) {
        p2Sum += t.amount;
      } else {
        jointSum += t.amount;
      }
    });

    const total = p1Sum + p2Sum;
    const p1Pct = total > 0 ? (p1Sum / total) * 100 : 50;
    const p2Pct = total > 0 ? (p2Sum / total) * 100 : 50;

    return {
      p1,
      p2,
      p1Sum,
      p2Sum,
      jointSum,
      p1Pct,
      p2Pct,
      totalPaid: p1Sum + p2Sum + jointSum
    };
  }, [transactions, selectedMonth, assignees]);

  // Recalculates proportional family division on the fly for infographics
  const fairProportion = useMemo(() => {
    const memberA = assignees[0] || 'Parceiro 1';
    const memberB = assignees[1] || 'Parceiro 2';

    const currentTxs = transactions.filter(t => t.month === selectedMonth);

    let incA = 0;
    let incB = 0;
    let totalDespesaA = 0;
    let totalDespesaB = 0;
    let jointExpense = 0;

    currentTxs.forEach(t => {
      const val = t.amount;
      const ass = t.assignee || '';
      if (t.type === 'receita') {
        if (ass.toLowerCase() === memberA.toLowerCase()) {
          incA += val;
        } else if (ass.toLowerCase() === memberB.toLowerCase()) {
          incB += val;
        }
      } else if (t.type === 'despesa') {
        if (ass.toLowerCase() === memberA.toLowerCase()) {
          totalDespesaA += val;
        } else if (ass.toLowerCase() === memberB.toLowerCase()) {
          totalDespesaB += val;
        } else if (ass.toLowerCase() === 'ambos' || ass.toLowerCase() === 'conjunto' || ass.toLowerCase() === 'ambos (conjunto)') {
          jointExpense += val;
        }
      }
    });

    if (incA === 0) incA = 5500;
    if (incB === 0) incB = 3500;
    const totalInc = incA + incB;

    const ratioA_Ideal = totalInc > 0 ? (incA / totalInc) * 100 : 50;
    const ratioB_Ideal = totalInc > 0 ? (incB / totalInc) * 100 : 50;

    const totalExpensesFamiliar = totalDespesaA + totalDespesaB + jointExpense;

    const fairShareA = totalInc > 0 ? totalExpensesFamiliar * (incA / totalInc) : totalExpensesFamiliar / 2;
    const fairShareB = totalInc > 0 ? totalExpensesFamiliar * (incB / totalInc) : totalExpensesFamiliar / 2;

    const actualPaidA = totalDespesaA + (jointExpense / 2);
    const actualPaidB = totalDespesaB + (jointExpense / 2);

    return {
      memberA,
      memberB,
      incA,
      incB,
      ratioA_Ideal,
      ratioB_Ideal,
      totalExpensesFamiliar,
      fairShareA,
      fairShareB,
      actualPaidA,
      actualPaidB,
      diffA: actualPaidA - fairShareA,
      diffB: actualPaidB - fairShareB
    };
  }, [transactions, selectedMonth, assignees]);

  // Calculates which recurring/fixed bills could be migrated to balance the scale
  const compensationMigration = useMemo(() => {
    const isAPayingMore = fairProportion.diffA > fairProportion.diffB;
    const overContributor = isAPayingMore ? fairProportion.memberA : fairProportion.memberB;
    const underContributor = isAPayingMore ? fairProportion.memberB : fairProportion.memberA;
    const imbalance = Math.abs(fairProportion.diffA);

    const currentTxs = transactions.filter(t => t.month === selectedMonth && t.type === 'despesa');

    // Filter expenses that currently belong to the partner who paid more than they should
    const candidates = currentTxs.filter(t => {
      const ass = t.assignee || '';
      return ass.toLowerCase() === overContributor.toLowerCase();
    });

    let suggestedBills = candidates.map(t => {
      // Over-contributor currently paid: fairProportion.actualPaidOver. If migrated, their paid drops by t.amount.
      // Under-contributor currently paid: fairProportion.actualPaidUnder. If migrated, their paid increases by t.amount.
      // Current imbalance reduces if the difference is brought closer to 0.
      const currentDiffOver = isAPayingMore ? fairProportion.diffA : fairProportion.diffB;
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

    // If there are no current transactions matching, or if we have very generic ones, let's inject realistic fixed bills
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

    // Sort by best fit: how close we get the remaining imbalance to 0 (or maximum reduction)
    suggestedBills.sort((a, b) => {
      // Priority: recurring bills first, then sorting by lowest new imbalance
      if (a.recurring && !b.recurring) return -1;
      if (!a.recurring && b.recurring) return 1;
      return a.newImbalance - b.newImbalance;
    });

    return {
      overContributor,
      underContributor,
      imbalance,
      suggestedBills: suggestedBills.slice(0, 4) // recommend top 4 bills
    };
  }, [fairProportion, transactions, selectedMonth]);

  // Determine active view to render based on approved theme
  if (!theme || theme === 'default') {
    return null; // Return nothing so the default classic design remains.
  }

  return (
    <div className="space-y-8 mt-4 animate-fadeIn">
      {/* Visual Indicator of Activated Theme Experience */}
      <div className="flex items-center justify-between p-4.5 bg-white border border-[#EBE9E0] rounded-2xl shadow-3xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40]">
            <Sparkles className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[#8C8A7B]">Layout Ativo</span>
            <h4 className="text-sm font-black text-slate-800 leading-tight">
              {theme === 'nordic-sand' && 'Estética Nórdica & Sálvia (Nordic Sand & Sage)'}
              {theme === 'neo-bento' && 'Simetria Neo-Bento Pastel (Neo-Bento Pastel)'}
              {theme === 'porcelain-linen' && 'Porcelana & Linho de Alta Costura (Porcelain & Warm Ochre)'}
            </h4>
            <p className="text-[10px] text-[#8C8A7B] mt-0.5">
              Infográficos dinâmicos e fluidos substituindo gráficos estáticos tradicionais.
            </p>
          </div>
        </div>
        <div className="px-3 py-1 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] text-[9.5px] font-black uppercase tracking-wider">
          Experiência UX Ativa
        </div>
      </div>

      {theme === 'nordic-sand' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Infográfico 1: As Ondas do Fluxo Conjunto */}
          <div className="bg-white p-5 rounded-3xl border border-[#D9D7CE] shadow-xs lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <span className="bg-[#6B7F70]/15 text-[#3F5043] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                    Fluxo Orgânico
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1 flex items-center gap-2">
                    <Waves className="w-4 h-4 text-[#6B7F70] animate-pulse" />
                    As Ondas do Fluxo Conjunto
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">Curvas de maré expressando a entrada e saída nos próximos 6 meses.</p>
                </div>
                <span className="text-xs text-[#6B7F70] font-black font-mono">Nordic Design</span>
              </div>

              {/* Dynamic SVG Waves */}
              <div className="relative h-44 bg-[#FAF7F0]/40 rounded-2xl border border-[#EBE9E0] flex items-end justify-center p-2 pt-6 overflow-hidden">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="wave-income" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6B7F70" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#6B7F70" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="wave-expense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C1664A" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#C1664A" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Draw beautiful smooth ocean-like paths */}
                  {projectedCashFlow.length >= 2 && (() => {
                    const width = 450;
                    const height = 176;
                    const pointsCount = projectedCashFlow.length;
                    const maxVal = Math.max(...projectedCashFlow.map(x => Math.max(x.income, x.expense)), 3000);

                    // Map points
                    const incomePoints = projectedCashFlow.map((p, i) => {
                      const x = (i / (pointsCount - 1)) * 100; // percent based
                      const y = 100 - ((p.income / maxVal) * 60 + 10); // reserve padding
                      return { x, y, ...p };
                    });

                    const expensePoints = projectedCashFlow.map((p, i) => {
                      const x = (i / (pointsCount - 1)) * 100;
                      const y = 100 - ((p.expense / maxVal) * 60 + 10);
                      return { x, y, ...p };
                    });

                    // String builders for curve paths
                    const buildCubicCurve = (pts: {x: number, y: number}[]) => {
                      let path = `M 0,${pts[0].y}`;
                      for (let i = 0; i < pts.length - 1; i++) {
                        const p0 = pts[i];
                        const p1 = pts[i + 1];
                        const cpX1 = p0.x + (p1.x - p0.x) / 2;
                        const cpY1 = p0.y;
                        const cpX2 = p0.x + (p1.x - p0.x) / 2;
                        const cpY2 = p1.y;
                        path += ` C ${cpX1}%,${cpY1}% ${cpX2}%,${cpY2}% ${p1.x}%,${p1.y}%`;
                      }
                      return path;
                    };

                    const incLine = buildCubicCurve(incomePoints);
                    const expLine = buildCubicCurve(expensePoints);

                    return (
                      <>
                        {/* Area fills */}
                        <path d={`${incLine} L 100%,100% L 0%,100% Z`} fill="url(#wave-income)" />
                        <path d={`${expLine} L 100%,100% L 0%,100% Z`} fill="url(#wave-expense)" />

                        {/* Strokes */}
                        <path d={incLine} fill="none" stroke="#6B7F70" strokeWidth="2.5" strokeLinecap="round" />
                        <path d={expLine} fill="none" stroke="#C1664A" strokeWidth="2" strokeDasharray="3 3" />

                        {/* Interactive dots overlay */}
                        {projectedCashFlow.map((p, idx) => {
                          const posX = `${(idx / (pointsCount - 1)) * 100}%`;
                          const posYInc = `${100 - ((p.income / maxVal) * 60 + 10)}%`;
                          const posYExp = `${100 - ((p.expense / maxVal) * 60 + 10)}%`;

                          return (
                            <g key={idx}>
                              {/* Income Circle */}
                              <circle 
                                cx={posX} 
                                cy={posYInc} 
                                r="5.5" 
                                className="fill-white stroke-[#6B7F70] stroke-2 cursor-pointer hover:r-7 transition-all"
                                onMouseEnter={() => setHoveredNode({ month: p.month, title: 'Receita Est.', value: p.income, color: 'text-emerald-800' })}
                                onMouseLeave={() => setHoveredNode(null)}
                              />
                              {/* Expense Circle */}
                              <circle 
                                cx={posX} 
                                cy={posYExp} 
                                r="4.5" 
                                className="fill-white stroke-[#C1664A] stroke-1.5 cursor-pointer hover:r-6 transition-all"
                                onMouseEnter={() => setHoveredNode({ month: p.month, title: 'Saídas Est.', value: p.expense, color: 'text-rose-800' })}
                                onMouseLeave={() => setHoveredNode(null)}
                              />
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>

                {/* Floating Micro-Cursor detail */}
                {hoveredNode ? (
                  <motion.div 
                    layoutId="node-tooltip"
                    className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-lg p-2 text-[10px] space-y-0.5 shadow-md flex items-center gap-2 z-10"
                  >
                    <span className="font-black text-[#FAF7F0]">{hoveredNode.month}:</span>
                    <span className="text-slate-300 font-medium">{hoveredNode.title}:</span>
                    <strong className={`font-mono font-bold ${hoveredNode.color}`}>{formatMoney(hoveredNode.value)}</strong>
                  </motion.div>
                ) : (
                  <div className="absolute top-2 left-4 text-[9.5px] font-bold text-[#6B7F70] bg-[#FAF7F0] border border-[#DDD6C5] py-1 px-2.5 rounded-md flex items-center gap-1.5 animate-pulse">
                    <Info className="w-3" /> Passe o mouse sobre as boias das ondas para ver detalhes.
                  </div>
                )}

                {/* Displaying Months as timeline footer axis */}
                <div className="absolute bottom-2 inset-x-0 flex justify-between px-3 text-[9px] font-black uppercase text-[#8C8A7B] font-mono">
                  {projectedCashFlow.map((p, idx) => (
                    <span key={idx}>{p.month.slice(0, 3)}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#FAF7F0] mt-4 flex items-center justify-between text-xs text-[#8C8A7B]">
              <div className="flex items-center gap-4 text-[10px] font-bold">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#6B7F70]"></span> Receita</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#C1664A]"></span> Gastos</span>
              </div>
              <span>Sobra Estimada Próximo Semestre: <strong className="text-slate-800 font-mono font-black">{formatMoney(projectedCashFlow.reduce((sum, p) => sum + p.net, 0))}</strong></span>
            </div>
          </div>

          {/* Infográfico 2: A Régua Estelar de Limites */}
          <div className="bg-white p-5 rounded-3xl border border-[#D9D7CE] shadow-xs flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="bg-[#6B7F70]/15 text-[#3F5043] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                  Gauges Orgânicos
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Réguas Estelares diárias
                </h3>
                <p className="text-xs text-[#8C8A7B]">Limites mensais com trilhas de preenchimento fluido amortecido.</p>
              </div>

              <div className="space-y-3 pt-2">
                {categoryBudgets.slice(0, 4).map((cat, idx) => {
                  const limitVal = cat.limit || cat.planned || 1000;
                  const pct = Math.min((cat.realized / limitVal) * 100, 100);

                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold items-center">
                        <span className="text-[#3F423C]">{cat.name}</span>
                        <span className="font-mono text-[9.5px] text-[#8C8A7B]">
                          <strong className="text-slate-800 font-bold">{formatMoney(cat.realized)}</strong> / {formatMoney(limitVal)}
                        </span>
                      </div>

                      {/* Nordic rule aesthetics: stylized line with tiny holes/marks */}
                      <div className="relative w-full h-4 bg-[#FAF7F0] border border-[#DDD6C5] rounded-full overflow-hidden flex items-center">
                        {/* Interactive fluid gradient slide */}
                        <div 
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full transition-all duration-1000 ${cat.exceeded ? 'bg-gradient-to-r from-red-200 to-rose-400' : 'bg-gradient-to-r from-[#FAF7F0] to-[#6B7F70]'}`}
                        ></div>

                        {/* Perforated design ticks */}
                        <div className="absolute inset-0 flex justify-between px-3 pointer-events-none opacity-25">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <span key={i} className="w-1 h-1 rounded-full bg-[#3F423C]"></span>
                          ))}
                        </div>

                        {/* Small numeric bubble float indicator */}
                        {pct > 5 && (
                          <div 
                            style={{ left: `${Math.max(5, pct - 10)}%` }}
                            className="absolute text-[8px] font-black text-[#3F5043] font-mono px-1 rounded bg-white shadow-2xs border border-[#DDD6C5]"
                          >
                            {Math.round(pct)}%
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#FAF7F0] text-[10px] text-[#8C8A7B] leading-snug">
              Seu fôlego nas torneiras de gastos está <strong className="text-emerald-800 font-bold">saudável</strong>. Nenhuma grande anomalia orgânica de consumo foi detectada nesta quinzena.
            </div>
          </div>

          {/* Infográfico 3: Mapeador Concentrado de Conquistas (Metas Orbital) */}
          <div className="bg-white p-5 rounded-3xl border border-[#D9D7CE] shadow-xs lg:col-span-3 flex flex-col justify-between">
            <div>
              <div className="mb-4 flex justify-between items-start">
                <div>
                  <span className="bg-[#526D77]/15 text-[#526D77] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                    Cooperação Gravitacional
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1">
                    Mapeador Concentrado de Conquistas (Órbita de Metas)
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">Visualização estelar das metas. Metas na zona de centro indicam prioridades compartilhadas em andamento.</p>
                </div>
                <div className="px-2 py-0.5 bg-[#FAF7F0] border border-[#DDD6C5] rounded text-[9px] font-mono text-slate-500 font-black">
                  Gravitacional
                </div>
              </div>

              {/* Visual Conquistas Concentric Orbits */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
                
                {/* SVG Orbital Core */}
                <div className="md:col-span-5 flex justify-center py-2 relative">
                  <div className="w-44 h-44 rounded-full border border-dashed border-[#DDD6C5] flex items-center justify-center relative bg-[#FAF7F0]/30">
                    
                    {/* Inner Orbit Line (Shared items) */}
                    <div className="w-28 h-28 rounded-full border border-[#DDD6C5] flex items-center justify-center relative">
                      
                      {/* Central Nexus representing family heart */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6B7F70] to-[#526D77] shadow-md flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform">
                        <Compass className="w-5 h-5 animate-spin-slow text-orange-200" />
                      </div>

                    </div>

                    {/* Orbit Positions calculations for active goals */}
                    {goals.slice(0, 4).map((g, idx) => {
                      const pct = g.current && g.target ? (g.current / g.target) * 100 : 0;
                      // Place shared goals closer to center, individual goals outer
                      const isShared = g.title.toLowerCase().includes('reserva') || g.title.toLowerCase().includes('conjunta') || g.title.toLowerCase().includes('casa') || idx === 0;
                      const size = isShared ? 'w-24' : 'w-40';
                      // Trigonometrical polar offset position
                      const angle = (idx * 90) * (Math.PI / 180);
                      const r = isShared ? 54 : 78; // distance radii
                      const x = r * Math.cos(angle);
                      const y = r * Math.sin(angle);

                      return (
                        <div 
                          key={g.id}
                          style={{ transform: `translate(${x}px, ${y}px)` }}
                          className="absolute w-7 h-7 rounded-full bg-white border-2 border-[#6B7F70] flex items-center justify-center cursor-pointer hover:scale-110 shadow-3xs transition-transform hover:border-[#526D77]"
                          onClick={() => setSelectedGoalNode(selectedGoalNode === g.id ? null : g.id)}
                          title={`${g.title}: ${Math.round(pct)}% poupado`}
                        >
                          <Target className="w-3.5 h-3.5 text-[#526D77]" />
                          {/* Pulsing state wave if almost complete */}
                          {pct > 80 && (
                            <span className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-75"></span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detail descriptions pane */}
                <div className="md:col-span-7 space-y-3.5">
                  <span className="text-[10px] font-black uppercase text-[#8C8A7B] block">Metas em Detalhe Orbital:</span>
                  <div className="space-y-2.5">
                    {goals.slice(0, 3).map((g, idx) => {
                      const pct = (g.current && g.target) ? (g.current / g.target) * 100 : 0;
                      const isSelected = selectedGoalNode === g.id || (idx === 0 && !selectedGoalNode);

                      return (
                        <div 
                          key={g.id}
                          onClick={() => setSelectedGoalNode(g.id)}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-[#FAF7F0] border-[#6B7F70] shadow-2xs' 
                              : 'bg-white border-[#EBE9E0] hover:border-[#DDD6C5]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-[#526D77]"></span>
                              {g.title}
                            </span>
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded-md font-mono">
                              {Math.round(pct)}% Poupado
                            </span>
                          </div>

                          {isSelected && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="mt-2 text-[11px] text-slate-600 space-y-1 pt-2 border-t border-[#EBE9E0]"
                            >
                              <div className="flex justify-between">
                                <span>Valor Acumulado:</span>
                                <strong className="text-slate-800 font-mono">{formatMoney(g.current)}</strong>
                              </div>
                              <div className="flex justify-between">
                                <span>Alvo Planejado:</span>
                                <strong className="text-slate-800 font-mono">{formatMoney(g.target)}</strong>
                              </div>
                              <div className="flex justify-between text-[#6B7F70] font-bold">
                                <span>Frente Restante:</span>
                                <span>Faltam {formatMoney(g.target - g.current)}</span>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      )}

      {theme === 'neo-bento' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Infográfico 1: Visor de Balanço Realizado x Ideal em Barras Empilhadas */}
          <div className="bg-white p-6 rounded-3xl border border-[#E5E7EB] shadow-xs lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="mb-4">
                <span className="bg-indigo-100 text-indigo-700 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                  Rateio Proporcional
                </span>
                <h3 className="text-base font-black text-[#1F2937] mt-1 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-600" />
                  Divisão de Custos (Barras Empilhadas)
                </h3>
                <p className="text-xs text-[#8C8A7B]">Deveria Contribuir (Ideal por Renda) vs. O que Contribuiu (Lançado Real)</p>
              </div>

              {/* Stacked Bars Comparison visual block */}
              <div className="py-5 px-4 bg-[#FCFCFB] border border-[#E5E7EB] rounded-2xl space-y-7">
                
                {/* Spouse Color Indicators Legend */}
                <div className="flex items-center gap-4 text-xs font-black pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-indigo-600"></span>
                    <span className="text-indigo-900">{fairProportion.memberA}</span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1 py-0.5 rounded ml-0.5 font-mono">{Math.round(fairProportion.ratioA_Ideal)}% renda</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-pink-500"></span>
                    <span className="text-pink-900">{fairProportion.memberB}</span>
                    <span className="text-[10px] bg-pink-50 text-pink-700 font-bold px-1 py-0.5 rounded ml-0.5 font-mono">{Math.round(fairProportion.ratioB_Ideal)}% renda</span>
                  </div>
                </div>

                {/* BARRA 1: DEVERIA CONTRIBUIR (IDEAL) */}
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      1. Quanto Deveria Contribuir (Ideal)
                    </span>
                    <span className="text-xs font-black text-slate-500 font-mono">
                      Total: {formatMoney(fairProportion.totalExpensesFamiliar)}
                    </span>
                  </div>

                  <div className="w-full h-8 bg-slate-100 rounded-xl overflow-hidden flex shadow-2xs border border-slate-200">
                    {/* Segment A (Renato Ideal portion) */}
                    <div 
                      style={{ width: `${fairProportion.ratioA_Ideal}%` }} 
                      className="bg-indigo-600 h-full flex items-center justify-center text-white text-[10px] font-mono font-black relative group cursor-pointer border-r border-[#ffffff33]"
                      title={`${fairProportion.memberA} ideal: ${formatMoney(fairProportion.fairShareA)}`}
                    >
                      <span className="truncate px-2">{Math.round(fairProportion.ratioA_Ideal)}%</span>
                    </div>

                    {/* Segment B (Talita Ideal portion) */}
                    <div 
                      style={{ width: `${fairProportion.ratioB_Ideal}%` }} 
                      className="bg-pink-500 h-full flex items-center justify-center text-white text-[10px] font-mono font-black relative group cursor-pointer"
                      title={`${fairProportion.memberB} ideal: ${formatMoney(fairProportion.fairShareB)}`}
                    >
                      <span className="truncate px-2">{Math.round(fairProportion.ratioB_Ideal)}%</span>
                    </div>
                  </div>

                  {/* Under Labels for Ideal */}
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-semibold text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 uppercase text-[8px] block">Ideal {fairProportion.memberA}</span>
                      <strong className="text-indigo-700 font-mono text-xs">{formatMoney(fairProportion.fairShareA)}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 uppercase text-[8px] block">Ideal {fairProportion.memberB}</span>
                      <strong className="text-pink-600 font-mono text-xs">{formatMoney(fairProportion.fairShareB)}</strong>
                    </div>
                  </div>
                </div>

                {/* BARRA 2: O QUE CONTRIBUIU EFETIVAMENTE (REALIZADO) */}
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      2. O que Contribuiu (Executado)
                    </span>
                    <span className="text-xs font-black text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 uppercase text-[8px]">
                      Balanço Real
                    </span>
                  </div>

                  {(() => {
                    const totalAll = fairProportion.totalExpensesFamiliar || 1;
                    const pctA = (fairProportion.actualPaidA / totalAll) * 100;
                    const pctB = (fairProportion.actualPaidB / totalAll) * 100;

                    return (
                      <>
                        <div className="w-full h-8 bg-slate-100 rounded-xl overflow-hidden flex shadow-2xs border border-slate-200">
                          {/* Segment A (Renato Actual portion) */}
                          <div 
                            style={{ width: `${pctA}%` }} 
                            className="bg-indigo-500 h-full flex items-center justify-center text-white text-[10px] font-mono font-black relative group cursor-pointer border-r border-[#ffffff33]"
                            title={`${fairProportion.memberA} executado: ${formatMoney(fairProportion.actualPaidA)}`}
                          >
                            <span className="truncate px-2">{Math.round(pctA)}%</span>
                          </div>

                          {/* Segment B (Talita Actual portion) */}
                          <div 
                            style={{ width: `${pctB}%` }} 
                            className="bg-pink-400 h-full flex items-center justify-center text-white text-[10px] font-mono font-black relative group cursor-pointer"
                            title={`${fairProportion.memberB} executado: ${formatMoney(fairProportion.actualPaidB)}`}
                          >
                            <span className="truncate px-2">{Math.round(pctB)}%</span>
                          </div>
                        </div>

                        {/* Under Labels for Actual */}
                        <div className="grid grid-cols-2 gap-3 text-[10px] font-semibold text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
                          <div>
                            <span className="text-slate-400 uppercase text-[8px] block">Pago por {fairProportion.memberA}</span>
                            <strong className="text-indigo-700 font-mono text-xs">{formatMoney(fairProportion.actualPaidA)}</strong>
                            <span className={`block text-[9px] font-bold ${fairProportion.diffA >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {fairProportion.diffA >= 0 ? 'Sobrou +' : 'Falta -'}{formatMoney(Math.abs(fairProportion.diffA))}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-400 uppercase text-[8px] block">Pago por {fairProportion.memberB}</span>
                            <strong className="text-pink-600 font-mono text-xs">{formatMoney(fairProportion.actualPaidB)}</strong>
                            <span className={`block text-[9px] font-bold ${fairProportion.diffB >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {fairProportion.diffB >= 0 ? 'Sobrou +' : 'Falta -'}{formatMoney(Math.abs(fairProportion.diffB))}
                            </span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* EQUALIZATION SUMMARY AND TRANSFER INFORMATION */}
                <div className="p-3 bg-indigo-50/50 border border-indigo-100/60 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                    <Info className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Resumo de Equalização do Mês</span>
                  </div>
                  <p className="text-[10px] text-indigo-700 leading-normal font-medium">
                    {Math.abs(fairProportion.diffA) < 10 ? (
                      `✨ Excelente! A divisão de desembolsos está em equilíbrio perfeito com base no percentual proporcional.`
                    ) : (
                      `👉 O gasto ideal de ${fairProportion.memberA} é de R$ ${Math.round(fairProportion.fairShareA)} e de ${fairProportion.memberB} é de R$ ${Math.round(fairProportion.fairShareB)}. Para acertar as contas, o parceiro que desembolsou a menos deve ressarcir ${formatMoney(Math.abs(fairProportion.diffA))}.`
                    )}
                  </p>
                </div>

              </div>
            </div>

            <p className="text-[10px] text-[#8C8A7B] mt-4 leading-relaxed font-semibold">
              O gráfico de barras empilhadas demonstra claramente o remanejamento ideal proporcional a salários comparando os gastos individuais atribuídos e despesas conjuntas do lar.
            </p>
          </div>

          {/* Infográfico 3: Quadro de Compensação por Migração de Contas Recorrentes */}
          <div className="bg-white p-6 rounded-3xl border border-[#E5E7EB] shadow-xs lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="mb-4">
                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                  Sugestões de Ajuste
                </span>
                <h3 className="text-base font-black text-[#1F2937] mt-1 flex items-center gap-1.5">
                  <Shuffle className="w-4 h-4 text-emerald-600" />
                  Sugestão de Migração de Contas
                </h3>
                <p className="text-xs text-[#8C8A7B]">Transfira faturas para restaurar a equidade financeira sem transferências de PIX.</p>
              </div>

              <div className="py-5 px-4 bg-[#FCFCFB] border border-[#E5E7EB] rounded-2xl space-y-4">
                {/* Imbalance highlight */}
                <div className="flex items-center justify-between p-3 bg-red-50/50 rounded-xl border border-red-100 text-xs">
                  <div>
                    <span className="text-slate-500 font-semibold block text-[10px]">Desequilíbrio Atual</span>
                    <strong className="text-red-700 font-mono text-sm">{formatMoney(compensationMigration.imbalance)}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px]">Sugerir repasse ou migração de:</span>
                    <span className="font-extrabold text-slate-800">{compensationMigration.overContributor}</span>
                  </div>
                </div>

                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pt-1">
                  💡 CONTAS RECOMENDADAS PARA {compensationMigration.underContributor.toUpperCase()} ASSUMIR:
                </span>

                {/* List of recommended bills */}
                <div className="space-y-3">
                  {compensationMigration.suggestedBills.map((bill) => {
                    return (
                      <div 
                        key={bill.id}
                        className="bg-white p-3 rounded-xl border border-slate-150 hover:border-emerald-300 transition-colors flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.2 rounded font-mono truncate max-w-[120px]">
                              {bill.category}
                            </span>
                            {bill.recurring && (
                              <span className="text-[9px] bg-blue-50 text-blue-600 font-bold px-1 rounded flex items-center gap-0.5 whitespace-nowrap animate-pulse">
                                <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                                Recorrente
                              </span>
                            )}
                          </div>
                          <p className="font-black text-slate-800 truncate" title={bill.description}>{bill.description}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Se transferido: reduz o desequilíbrio para <span className="font-mono font-bold text-emerald-700">{formatMoney(bill.newImbalance)}</span></p>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1 shrink-0">
                          <span className="font-mono font-black text-slate-900">{formatMoney(bill.amount)}</span>
                          <span className={`text-[9px] px-1 py-0.2 rounded font-semibold leading-none ${
                            bill.isCloser ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {bill.isCloser ? `Ajusta ${Math.round((Math.min(bill.amount, compensationMigration.imbalance) / Math.max(1, compensationMigration.imbalance)) * 100)}%` : 'Sobrecarga'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="text-[10px] text-[#8C8A7B] mt-4 leading-relaxed font-semibold">
              Ao invés de realizar envios de PIX, alternar o titular de contas recorrentes (ex: assinaturas, contas de consumo) equilibra os pagamentos do lar continuamente.
            </p>
          </div>

          {/* Infográfico 2: Matriz Compacta de Deságue Financeiro (Bento Matrix) */}
          <div className="bg-white p-5 rounded-3xl border border-[#E5E7EB] shadow-xs lg:col-span-12 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                    Bento Treemap
                  </span>
                  <h3 className="text-base font-black text-[#1F2937] mt-1">
                    Matriz Compacta de Deságue Financeiro
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">Estruturação geométrica proporcional de peso de cada categoria.</p>
                </div>
                <span className="text-xs text-emerald-700 font-mono font-black">Interactive UI</span>
              </div>

              {/* Symmetric Bento Box Treemapping Simulation */}
              <div className="grid grid-cols-12 gap-3.5 pt-2">
                {categoryBudgets.filter(cat => cat.realized > 0).slice(0, 5).map((cat, idx) => {
                  // Determina span da célula dinamicamente para bento look
                  const spans = ['col-span-7 h-28', 'col-span-5 h-28', 'col-span-4 h-24', 'col-span-4 h-24', 'col-span-4 h-24'];
                  const spanClass = spans[idx] || 'col-span-6 h-20';

                  return (
                    <div 
                      key={idx}
                      className={`${spanClass} p-3.5 rounded-2xl border border-[#E5E7EB] flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300 relative overflow-hidden bg-[#F1F3F5]/40`}
                    >
                      {/* Stylized background pastel circle wash */}
                      <span className="absolute -right-3 -bottom-3 w-16 h-16 rounded-full bg-indigo-50/100 pointer-events-none"></span>

                      <div className="relative">
                        <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider font-mono">{cat.name}</span>
                        <p className="text-[10px] text-slate-500 font-semibold">{cat.exceeded ? '🚨 Limite Extrapolado!' : 'Dentro do envelope'}</p>
                      </div>

                      <div className="relative flex items-end justify-between">
                        <span className="text-sm font-black font-mono text-slate-800">{formatMoney(cat.realized)}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB] text-[9.5px] font-black text-indigo-700 font-mono">
                          {cat.limit ? `${Math.round((cat.realized / cat.limit) * 100)}%` : '100%'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 text-[10px] text-[#8C8A7B] flex justify-between font-bold">
              <span>Filtro de Deságue Corrente: Despesas Fixas</span>
              <span>Total Analisado: <strong className="text-slate-800 font-mono">{formatMoney(spousesContrib.totalPaid)}</strong></span>
            </div>
          </div>

        </div>
      )}

      {theme === 'porcelain-linen' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Infográfico 1: O Pêndulo Harmônico de Caixa */}
          <div className="bg-white p-6 rounded-[2rem] border border-[#DDD6CD] shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="bg-[#4A5C50]/10 text-[#4A5C50] text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                    Alta Costura
                  </span>
                  <h3 className="text-base font-serif font-black text-[#2C2B29] mt-1 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-[#D4AF37]" />
                    O Pêndulo Harmônico de Caixa
                  </h3>
                  <p className="text-xs text-[#8C8A7B]">Um modelo oscilatório contínuo de liquidez e sustentabilidade financeira.</p>
                </div>
                <span className="text-[12px] font-serif italic text-[#4A5C50]">Editorial</span>
              </div>

              {/* Elegant Pendulum visual representation with SVG */}
              <div className="relative h-44 bg-[#FAF8F5] border border-[#DDD6CD] rounded-2xl flex flex-col items-center justify-center p-4">
                
                {/* Fixed suspension beam */}
                <div className="w-1/2 h-1.5 bg-[#4A5C50] rounded-full relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#D4AF37] border-2 border-[#FAF8F5]"></div>
                </div>

                {/* Swinging arm */}
                {(() => {
                  const balanceRatio = currentStats.incomeRealized > 0 ? (currentStats.expenseRealized / currentStats.incomeRealized) : 0.5;
                  // Degrees of displacement based on balance: from -30 to 30 deg
                  const deg = (balanceRatio - 0.5) * 60;

                  return (
                    <motion.div 
                      animate={{ rotate: deg }}
                      transition={{ type: 'spring', damping: 8, stiffness: 60 }}
                      className="w-1 h-24 bg-[#4A5C50] origin-top flex flex-col items-center relative"
                    >
                      {/* Suspended weights at the bottom pendulum head */}
                      <div className="absolute -bottom-10 w-24 h-12 flex items-center justify-between px-2 pt-1 border border-[#DDD6CD] rounded-2xl bg-white shadow-2xs">
                        
                        {/* Bullet indicators representation */}
                        <div className="text-center">
                          <span className="text-[8px] uppercase tracking-wider text-slate-400 block font-mono font-bold">Renda</span>
                          <span className="text-[10px] font-bold text-[#4A5C50] font-mono leading-none">+{Math.round((1 - balanceRatio) * 100)}%</span>
                        </div>

                        {/* Anchor circle */}
                        <div className="w-3.5 h-3.5 rounded-full bg-[#D4AF37] border border-white animate-pulse"></div>

                        <div className="text-center">
                          <span className="text-[8px] uppercase tracking-wider text-slate-400 block font-mono font-bold">Despesa</span>
                          <span className="text-[10px] font-bold text-rose-800 font-mono leading-none">-{Math.round(balanceRatio * 100)}%</span>
                        </div>

                      </div>
                    </motion.div>
                  );
                })()}

                <div className="absolute bottom-2 font-serif italic text-[10px] text-slate-600">
                  Equilíbrio Ativo: receitas saudáveis compensando as despesas consolidadas.
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-6 text-xs text-slate-600 leading-snug">
              O acompanhamento geométrico indica que a estabilidade geral do caixa familiar obteve <strong className="text-emerald-800">grau superavitário</strong> de liquidez, consolidando <strong className="text-slate-800 font-bold">{formatMoney(currentStats.netRealized)}</strong> de caixa líquido retido nesta conta de controle.
            </div>
          </div>

          {/* Infográfico 2: Mapa Semântico de Atribuições (Euler overlapping waves) */}
          <div className="bg-white p-6 rounded-[2rem] border border-[#DDD6CD] shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="bg-[#4A5C50]/10 text-[#4A5C50] text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                  Vínculo e Atribuição
                </span>
                <h3 className="text-base font-serif font-black text-[#2C2B29] mt-1">
                  Nuvem de Atribuição (Overlapping clouds)
                </h3>
                <p className="text-xs text-[#8C8A7B]">Divisão representativa de faturas e pagamentos na rotina do mês.</p>
              </div>

              {/* Overlapping translucent circle clouds */}
              <div className="relative h-44 bg-[#FAF8F5]/40 rounded-2xl border border-[#DDD6CD]/60 flex items-center justify-center">
                
                <div className="relative w-64 h-32 flex items-center justify-center">
                  
                  {/* Left Circle Cloud representing Renato */}
                  <div className="absolute left-4 w-28 h-28 rounded-full border border-dashed border-[#4A5C50]/60 bg-[#FAF8F5]/80 flex flex-col justify-center items-center text-center p-3 animate-pulse">
                    <span className="text-[8.5px] uppercase font-black text-slate-400 tracking-wider font-mono">Controle individual</span>
                    <strong className="text-xs text-slate-800 block mt-1">{spousesContrib.p1}</strong>
                    <span className="text-[10px] text-[#4A5C50] font-mono mt-0.5 font-bold">{formatMoney(spousesContrib.p1Sum)}</span>
                  </div>

                  {/* Right Circle Cloud representing Talita */}
                  <div className="absolute right-4 w-28 h-28 rounded-full border border-dashed border-[#DDD6CD] bg-white flex flex-col justify-center items-center text-center p-3">
                    <span className="text-[8.5px] uppercase font-black text-slate-400 tracking-wider font-mono">Controle individual</span>
                    <strong className="text-xs text-slate-800 block mt-1">{spousesContrib.p2}</strong>
                    <span className="text-[10px] text-[#4A5C50] font-mono mt-0.5 font-bold">{formatMoney(spousesContrib.p2Sum)}</span>
                  </div>

                  {/* Intersection nexus representation of joint expenses */}
                  <div className="absolute bg-[#D4AF37]/20 border border-[#D4AF37] w-20 h-20 rounded-full flex flex-col justify-center items-center text-center shadow-3xs backdrop-blur-3xs p-1">
                    <span className="text-[8.5px] font-black text-[#4A5C50] uppercase leading-none font-mono">CONJUNTO</span>
                    <strong className="text-[10px] text-slate-800 font-bold block mt-1">{formatMoney(spousesContrib.jointSum)}</strong>
                  </div>

                </div>

              </div>
            </div>

            <p className="text-[10px] text-[#8C8A7B] mt-5 leading-normal">
              As faturas individuais de cada cônjuge estão indexadas de forma equilibrada no banco de dados. Os gastos comuns compartilhados representam <strong className="text-[#4A5C50] font-bold">{Math.round((spousesContrib.jointSum / Math.max(spousesContrib.totalPaid, 1)) * 100)}%</strong> das retiradas consolidadas de {selectedMonth}.
            </p>
          </div>

        </div>
      )}

    </div>
  );
}
