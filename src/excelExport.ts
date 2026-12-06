import * as XLSX from 'xlsx';
import { Transaction, Category } from './types';

/**
 * Generates and downloads a complete Excel (.xlsx) workbook of all user transactions and categories.
 */
export function exportCompleteDatabaseToExcel(
  transactions: Transaction[],
  categories?: Category[],
  userIdentifier: string = 'Casal'
): void {
  // 1. Sort transactions chronologically: Year asc, Month order, DueDate asc
  const monthOrder = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const sortedTxs = [...transactions].sort((a, b) => {
    const yearA = a.year || 2026;
    const yearB = b.year || 2026;
    if (yearA !== yearB) return yearA - yearB;

    const mIdxA = monthOrder.indexOf(a.month);
    const mIdxB = monthOrder.indexOf(b.month);
    if (mIdxA !== mIdxB) return mIdxA - mIdxB;

    const dayA = parseInt(a.dueDate || '1', 10);
    const dayB = parseInt(b.dueDate || '1', 10);
    return dayA - dayB;
  });

  // 2. Prepare Data Rows for Sheet 1
  let totalReceitas = 0;
  let totalDespesas = 0;
  let totalPagas = 0;
  let totalPendentes = 0;

  const txRows = sortedTxs.map(t => {
    const val = Number(t.amount) || 0;
    if (t.type === 'receita') {
      totalReceitas += val;
    } else {
      totalDespesas += val;
      if (t.status === 'Realizado') {
        totalPagas += val;
      } else {
        totalPendentes += val;
      }
    }

    let parcelas = '-';
    if (t.installmentsCount && t.installmentsCount > 1) {
      parcelas = `${t.installmentNumber || 1}/${t.installmentsCount}`;
    }

    return {
      'Ano': t.year || 2026,
      'Mês': t.month || '-',
      'Dia Vencimento': t.dueDate || '-',
      'Tipo': t.type === 'receita' ? 'Receita' : 'Despesa',
      'Categoria': t.category || 'Geral',
      'Subcategoria': t.subCategory || '-',
      'Descrição': t.description || '-',
      'Valor (R$)': val,
      'Status': t.status === 'Realizado' ? 'Realizado (Pago)' : 'Planejado (Pendente)',
      'Responsável': t.assignee || 'Conjunto',
      'Meio de Pagamento / Benefício': t.mealBenefitType && t.mealBenefitType !== 'Nenhum' ? t.mealBenefitType : 'Conta Corrente / Cartão',
      'Recorrente': t.recurring ? (t.recurrenceType || 'Sim') : 'Não',
      'Parcela': parcelas,
      'ID do Registro': t.id
    };
  });

  // Append empty row and Totals Summary
  const emptyRow: Record<string, any> = {};
  const totalReceitasRow = {
    'Ano': '',
    'Mês': '',
    'Dia Vencimento': '',
    'Tipo': 'RESUMO',
    'Categoria': 'TOTAL RECEITAS',
    'Subcategoria': '',
    'Descrição': 'Soma de todas as entradas',
    'Valor (R$)': totalReceitas,
    'Status': '',
    'Responsável': '',
    'Meio de Pagamento / Benefício': '',
    'Recorrente': '',
    'Parcela': '',
    'ID do Registro': ''
  };

  const totalDespesasRow = {
    'Ano': '',
    'Mês': '',
    'Dia Vencimento': '',
    'Tipo': 'RESUMO',
    'Categoria': 'TOTAL DESPESAS',
    'Subcategoria': '',
    'Descrição': `Pagas: R$ ${totalPagas.toFixed(2)} | Pendentes: R$ ${totalPendentes.toFixed(2)}`,
    'Valor (R$)': totalDespesas,
    'Status': '',
    'Responsável': '',
    'Meio de Pagamento / Benefício': '',
    'Recorrente': '',
    'Parcela': '',
    'ID do Registro': ''
  };

  const saldoLiquidoRow = {
    'Ano': '',
    'Mês': '',
    'Dia Vencimento': '',
    'Tipo': 'RESUMO',
    'Categoria': 'SALDO LÍQUIDO HISTÓRICO',
    'Subcategoria': '',
    'Descrição': 'Receitas menos Despesas',
    'Valor (R$)': totalReceitas - totalDespesas,
    'Status': '',
    'Responsável': '',
    'Meio de Pagamento / Benefício': '',
    'Recorrente': '',
    'Parcela': '',
    'ID do Registro': ''
  };

  const finalRows = [
    ...txRows,
    emptyRow,
    totalReceitasRow,
    totalDespesasRow,
    saldoLiquidoRow
  ];

  // Create Workbook
  const wb = XLSX.utils.book_new();

  // 3. Create Sheet 1: Lançamentos
  const wsTxs = XLSX.utils.json_to_sheet(finalRows);

  // Set column widths based on maximum content length
  const colWidths = [
    { wch: 8 },  // Ano
    { wch: 14 }, // Mês
    { wch: 16 }, // Dia Vencimento
    { wch: 12 }, // Tipo
    { wch: 22 }, // Categoria
    { wch: 22 }, // Subcategoria
    { wch: 35 }, // Descrição
    { wch: 16 }, // Valor (R$)
    { wch: 22 }, // Status
    { wch: 18 }, // Responsável
    { wch: 30 }, // Meio de Pagamento / Benefício
    { wch: 14 }, // Recorrente
    { wch: 12 }, // Parcela
    { wch: 25 }, // ID
  ];
  wsTxs['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, wsTxs, 'Lançamentos');

  // 4. Create Sheet 2: Categorias & Limites (if available)
  if (categories && categories.length > 0) {
    const catRows = categories.map(c => ({
      'ID Categoria': c.id,
      'Nome da Categoria': c.name,
      'Tipo': c.type === 'receita' ? 'Receita' : 'Despesa',
      'Teto / Limite Mensal (R$)': c.limit || 0,
      'Subcategorias Cadastradas': c.subcategories ? c.subcategories.map(s => s.name).join(', ') : 'Nenhuma'
    }));

    const wsCats = XLSX.utils.json_to_sheet(catRows);
    wsCats['!cols'] = [
      { wch: 15 },
      { wch: 25 },
      { wch: 14 },
      { wch: 25 },
      { wch: 50 },
    ];
    XLSX.utils.book_append_sheet(wb, wsCats, 'Categorias & Metas');
  }

  // 5. Generate and download file
  const today = new Date().toISOString().split('T')[0];
  const cleanUser = userIdentifier.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `Backup_Completo_${cleanUser}_${today}.xlsx`;

  XLSX.writeFile(wb, fileName);
}
