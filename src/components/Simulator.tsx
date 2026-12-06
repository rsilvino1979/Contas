import React, { useMemo, useState } from 'react';
import { Transaction, Category, FinancialGoal } from '../types';
import { formatMoney, formatNumberBr } from '../utils';
import { Sliders, Sparkles, AlertCircle, TrendingDown, Coins, BrainCircuit, ArrowRight, Lightbulb, Check, Landmark, Percent } from 'lucide-react';

interface SimulatorProps {
  selectedMonth: string;
  transactions: Transaction[];
  categories: Category[];
  goals: FinancialGoal[];
  assignees?: string[];
}

export default function Simulator({
  selectedMonth,
  transactions,
  categories,
  goals,
  assignees = [],
}: SimulatorProps) {

  // Simulator Sliders State (-100% to +100%)
  const [lazerSlider, setLazerSlider] = useState(0);
  const [alimentacaoSlider, setAlimentacaoSlider] = useState(0);
  const [habitacaoSlider, setHabitacaoSlider] = useState(0);
  const [receitaExtraVal, setReceitaExtraVal] = useState('0');

  // Compute stats of original vs simulated month in real-time
  const currentMonthTxs = useMemo(() => {
    return transactions.filter(t => t.month === selectedMonth);
  }, [transactions, selectedMonth]);

  const simulationMath = useMemo(() => {
    const originalIncome = currentMonthTxs.filter(t => t.type === 'receita').reduce((sum, t) => sum + t.amount, 0);
    const originalExpense = currentMonthTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
    
    let simulatedExpense = 0;
    
    currentMonthTxs.forEach(t => {
      if (t.type === 'despesa') {
        let amt = t.amount;
        if (t.category === 'Lazer & Cultura') {
          amt = amt * (1 + (lazerSlider / 100));
        } else if (t.category === 'Alimentação') {
          amt = amt * (1 + (alimentacaoSlider / 100));
        } else if (t.category === 'Habitação') {
          amt = amt * (1 + (habitacaoSlider / 100));
        }
        simulatedExpense += amt;
      }
    });

    const extraAmt = parseFloat(receitaExtraVal) || 0;
    const simulatedIncome = originalIncome + extraAmt;

    const originalNet = originalIncome - originalExpense;
    const simulatedNet = simulatedIncome - simulatedExpense;
    const monthlyDifference = simulatedNet - originalNet;
    const projectAnnualSavings = monthlyDifference * 12;

    return {
      originalIncome,
      originalExpense,
      originalNet,
      simulatedIncome,
      simulatedExpense,
      simulatedNet,
      monthlyDifference,
      projectAnnualSavings
    };
  }, [currentMonthTxs, lazerSlider, alimentacaoSlider, habitacaoSlider, receitaExtraVal]);

  // Advisor / Heuristics recommendations logic (Instant local dynamic engine)
  const advisorTips = useMemo(() => {
    const tips = [];
    const monthlyIncome = simulationMath.originalIncome;
    const monthlyExpense = simulationMath.originalExpense;
    const savingsRatio = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100 : 0;

    // Filter out Ambos, Conjunto, Marido, Esposa from active family members
    const cleanList = assignees.filter(item => item !== 'Ambos' && item !== 'ambos' && item !== 'Conjunto' && item !== 'Marido' && item !== 'Esposa');
    
    // Fallback if no assignees state passed: find uniquely in transactions or currentMonthTxs
    const currentAssignees = cleanList.length > 0 
      ? cleanList 
      : Array.from(new Set(transactions.map(t => t.assignee).filter(Boolean)))
          .filter(item => item !== 'Ambos' && item !== 'ambos' && item !== 'Conjunto' && item !== 'Marido' && item !== 'Esposa');
    
    if (currentAssignees.length === 0) {
      currentAssignees.push('Renato');
    }

    // Tip 1: Base Savings Rate
    if (savingsRatio < 15) {
      tips.push({
        id: 't-1',
        type: 'warning',
        title: 'Taxa de Poupança Familiar está Abaixo do Recomendável',
        message: `Atualmente vocês estão poupando somente ${savingsRatio.toFixed(1)}% do orçamento familiar para o futuro. Idealmente, tentem manter a meta de poupança acima de 15%. Reduzir Lazer em 15% traria mais segurança para suas metas.`
      });
    } else {
      tips.push({
        id: 't-1',
        type: 'success',
        title: 'Excelente Margem de Poupança Familiar!',
        message: `Parabéns! Vocês estão guardando ${savingsRatio.toFixed(1)}% da receita das contas mensais. Essa sobra favorece o cumprimento rápido das metas de longo prazo da família.`
      });
    }

    // Dynamic individual stats for each assignee in currentMonthTxs
    const individualIncomes: Record<string, number> = {};
    const individualNominalExpenses: Record<string, number> = {};
    
    currentAssignees.forEach(name => {
      individualIncomes[name] = currentMonthTxs.filter(t => t.type === 'receita' && t.assignee === name).reduce((sum, t) => sum + t.amount, 0);
      individualNominalExpenses[name] = currentMonthTxs.filter(t => t.type === 'despesa' && t.assignee === name).reduce((sum, t) => sum + t.amount, 0);
    });

    // Sum of income of active members
    const totalAssigneeIncome = currentAssignees.reduce((sum, name) => sum + (individualIncomes[name] || 0), 0);

    // Sum of shared "Ambos" expenses
    const totalAmbosExpenses = currentMonthTxs
      .filter(t => t.type === 'despesa' && (t.assignee === 'Ambos' || t.assignee === 'ambos'))
      .reduce((sum, t) => sum + t.amount, 0);

    // Tip 2: Fairness in Joint payments (Ajuste de Rateio de Despesas Compartilhadas 'Ambos')
    if (totalAmbosExpenses > 0 && totalAssigneeIncome > 0 && currentAssignees.length > 1) {
      const shareMessages = currentAssignees.map(name => {
        const income = individualIncomes[name] || 0;
        const proportion = income / totalAssigneeIncome;
        const percent = Math.round(proportion * 100);
        const fairPay = totalAmbosExpenses * proportion;
        return `${name} (receita ${formatMoney(income)} equivalente a ${percent}%): deve arcar com ${formatMoney(fairPay)} das despesas sob a marca 'Ambos'.`;
      });

      tips.push({
        id: 't-2',
        type: 'info',
        title: 'Ajuste de Rateio de Despesas compartilhadas (Ambos)',
        message: `As despesas marcadas para 'Ambos' somam ${formatMoney(totalAmbosExpenses)}. Um rateio proporcional de acordo com a composição de renda da família seria: ${shareMessages.join(' | ')}`
      });
    }

    // Tip 3: Risk Balance (Risco de faturas/contas individuais superando receitas)
    currentAssignees.forEach(name => {
      const income = individualIncomes[name] || 0;
      const nominalExp = individualNominalExpenses[name] || 0;
      const proportion = totalAssigneeIncome > 0 ? (income / totalAssigneeIncome) : (1 / currentAssignees.length);
      const ambosShare = totalAmbosExpenses * proportion;
      const totalAdjustedExp = nominalExp + ambosShare;

      if (totalAdjustedExp > income && income > 0) {
        tips.push({
          id: `t-risk-${name}`,
          type: 'danger',
          title: `Aviso de Inadimplência: Contas de ${name}`,
          message: `As faturas e contas destinadas a/o ${name} (somando a despesa individual de ${formatMoney(nominalExp)} e o rateio de Ambos de ${formatMoney(ambosShare)}) somam ${formatMoney(totalAdjustedExp)}, superando sua renda individual de ${formatMoney(income)}. Recomendável transferir parte destas faturas ou fazer reforço de caixa.`
        });
      }
    });

    // Tip 4: Emergency Fund milestones
    const emergencyFund = goals.find(g => g.title.toLowerCase().includes('reserva'));
    if (emergencyFund && emergencyFund.current < emergencyFund.target) {
      const gap = emergencyFund.target - emergencyFund.current;
      tips.push({
        id: 't-4',
        type: 'success',
        title: 'Fortalecimento da Reserva de Emergência',
        message: `Faltam ${formatMoney(gap)} para atingir os ${formatMoney(emergencyFund.target)} do fundo de segurança familiar. Se vocês realizarem economias de 10% em Alimentação e Lazer neste mês, poderão destinar mais de R$ 350,00 adicionais para completar este sonho mais rápido!`
      });
    }

    return tips;
  }, [simulationMath, currentMonthTxs, goals, assignees, transactions]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="simulator-view">
      
      {/* Col 7: Sliders de Ajuste do Simulador */}
      <div className="lg:col-span-7 bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col">
        <div className="mb-6">
          <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#5A5A40]" />
            Simulador de Cenários Financeiros
          </h3>
          <p className="text-xs text-[#8C8A7B]">
            Arraste os sliders abaixo para ajustar grupos de despesas e simular o impacto anual nos investimentos da família.
          </p>
        </div>

        {/* Sliders de Ajustes */}
        <div className="space-y-6 flex-grow">
          
          {/* Lazer Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">Lazer & Cultura</span>
              <span className={`font-mono font-bold ${lazerSlider > 0 ? 'text-[#C1664A]' : lazerSlider < 0 ? 'text-[#526352]' : 'text-slate-500'}`}>
                {lazerSlider > 0 ? `+${lazerSlider}` : lazerSlider}%
              </span>
            </div>
            <input 
              type="range"
              min="-60"
              max="60"
              step="5"
              value={lazerSlider}
              onChange={(e) => setLazerSlider(parseInt(e.target.value))}
              className="w-full h-1.5 bg-[#F5F4EF] rounded-lg appearance-none cursor-pointer accent-[#5A5A40]"
            />
            <div className="flex justify-between text-[10px] text-[#8C8A7B]">
              <span>Economizar 60%</span>
              <span>Gasto Normal</span>
              <span>Aumentar 60%</span>
            </div>
          </div>

          {/* Alimentação Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">Alimentação (Supermercado / Jantares)</span>
              <span className={`font-mono font-bold ${alimentacaoSlider > 0 ? 'text-[#C1664A]' : alimentacaoSlider < 0 ? 'text-[#526352]' : 'text-slate-500'}`}>
                {alimentacaoSlider > 0 ? `+${alimentacaoSlider}` : alimentacaoSlider}%
              </span>
            </div>
            <input 
              type="range"
              min="-40"
              max="40"
              step="5"
              value={alimentacaoSlider}
              onChange={(e) => setAlimentacaoSlider(parseInt(e.target.value))}
              className="w-full h-1.5 bg-[#F5F4EF] rounded-lg appearance-none cursor-pointer accent-[#5A5A40]"
            />
            <div className="flex justify-between text-[10px] text-[#8C8A7B]">
              <span>Economizar 40%</span>
              <span>Gasto Normal</span>
              <span>Aumentar 40%</span>
            </div>
          </div>

          {/* Habitação Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">Habitação (Consumos e Energia de Casa)</span>
              <span className={`font-mono font-bold ${habitacaoSlider > 0 ? 'text-[#C1664A]' : habitacaoSlider < 0 ? 'text-[#526352]' : 'text-slate-500'}`}>
                {habitacaoSlider > 0 ? `+${habitacaoSlider}` : habitacaoSlider}%
              </span>
            </div>
            <input 
              type="range"
              min="-30"
              max="30"
              step="5"
              value={habitacaoSlider}
              onChange={(e) => setHabitacaoSlider(parseInt(e.target.value))}
              className="w-full h-1.5 bg-[#F5F4EF] rounded-lg appearance-none cursor-pointer accent-[#5A5A40]"
            />
            <div className="flex justify-between text-[10px] text-[#8C8A7B]">
              <span>Economizar 30%</span>
              <span>Gasto Normal</span>
              <span>Aumentar 30%</span>
            </div>
          </div>

          {/* Receita Extra input */}
          <div className="pt-4 border-t border-[#EBE9E0] space-y-2">
            <span className="text-xs font-bold text-slate-700 block">Efeito de Receita Extra Mensal / Aumento</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#8C8A7B] font-bold">R$</span>
              <input 
                type="number" 
                placeholder="Ex. 1200"
                value={receitaExtraVal}
                onChange={(e) => setReceitaExtraVal(e.target.value)}
                className="border border-[#D9D7CE] rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-bold w-36 focus:border-[#5A5A40] outline-none"
              />
              <span className="text-[10px] text-[#8C8A7B] font-semibold">adicionados às receitas de {selectedMonth}</span>
            </div>
          </div>

        </div>

        {/* Economia gerada summary */}
        <div className="mt-8 bg-[#7A8F7A]/10 p-5 rounded-2xl border border-[#7A8F7A]/20 flex items-center justify-between text-[#4A4A35]">
          <div>
            <span className="text-xs font-bold uppercase text-[#5A5A40]">Previsão Familiar Extra</span>
            <p className="text-xs text-[#526352] font-semibold leading-relaxed mt-0.5">
              Impacto projetado caso adotem estas medidas nos próximos 12 meses:
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[#8C8A7B] block font-bold leading-none">ECONOMIA ANUAL</span>
            <span className={`text-xl font-black mt-1 block ${simulationMath.projectAnnualSavings >= 0 ? 'text-[#526352]' : 'text-[#C1664A]'}`}>
              {formatMoney(simulationMath.projectAnnualSavings)}
            </span>
          </div>
        </div>

      </div>

      {/* Col 5: Sugestões e Recomendações do Assistente Inteligente */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        <div className="bg-white p-6 rounded-[2rem] border border-[#EBE9E0] shadow-sm flex flex-col flex-1">
          <div className="mb-4">
            <h3 className="text-base font-serif font-bold text-[#4A4A35] flex items-center gap-1.5">
              <BrainCircuit className="w-5 h-5 text-[#5A5A40]" />
              Recomendações do Assistente Familiar
            </h3>
            <p className="text-xs text-[#8C8A7B]">Heurísticas de sustentabilidade e conselhos de adequação financeira para a família.</p>
          </div>

          {/* Dynamic recommendations array rendering */}
          <div className="space-y-4 overflow-y-auto max-h-[460px] pr-1 flex-grow">
            {advisorTips.map((tip) => (
              <div 
                key={tip.id} 
                className={`p-4 rounded-xl border flex flex-col gap-1.5 ${
                  tip.type === 'danger' 
                    ? 'bg-[#C1664A]/10 border-[#C1664A]/25 text-[#4A4A35]' 
                    : tip.type === 'warning' 
                      ? 'bg-amber-50 border-amber-200/50 text-[#4A4A35]' 
                      : tip.type === 'success'
                        ? 'bg-[#7A8F7A]/15 border-[#7A8F7A]/30 text-[#4A4A35]'
                        : 'bg-[#5A5A40]/10 border-[#5A5A40]/20 text-[#4A4A35]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">
                    {tip.type === 'danger' ? '🚨' : tip.type === 'warning' ? '⚠️' : tip.type === 'success' ? '✨' : '💡'}
                  </span>
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    tip.type === 'danger' 
                      ? 'text-[#C1664A]' 
                      : tip.type === 'warning' 
                        ? 'text-amber-800' 
                        : tip.type === 'success'
                          ? 'text-[#526352]'
                          : 'text-[#4A4A35]'
                  }`}>
                    {tip.title}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {tip.message}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#EBE9E0]/50 bg-[#F9F8F4] p-4.5 rounded-xl border border-[#D9D7CE]/35 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#7A8F7A] shrink-0" />
            <span className="text-[10px] text-[#8C8A7B] font-semibold leading-normal">
              O controle de conflitos sobre dinheiro na família começa com a clareza da divisão proporcional. Use essas dicas para conversas estruturadas!
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
