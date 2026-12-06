import { Transaction } from './types';
import { MONTHS } from './mockData';

/**
 * Utility functions for formatting and calculations.
 */

/**
 * Formats a number to Brazilian Real (R$ 1.234,56)
 */
export function formatMoney(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return 'R$ 0,00';
  }
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `R$ ${formatted}`;
}

/**
 * Formats a number with dot as thousands separator and comma as decimal separator (1.234,56)
 */
export function formatNumberBr(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '0,00';
  }
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a number with dot as thousands separator and custom decimals
 */
export function formatNumberBrCustom(amount: number, minDecimals = 0, maxDecimals = 2): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '0';
  }
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(amount);
}

export function getBaseRecurringDescription(desc: string): string {
  return desc.replace(/\s*\(\d+\/\d+\)$/, '').trim().toLowerCase();
}

export function getRelatedRecurringTransactions(tx: Transaction, allTransactions: Transaction[]): Transaction[] {
  if (!tx.recurring) return [];
  const baseDesc = getBaseRecurringDescription(tx.description);

  return allTransactions.filter(other => {
    if (other.id === tx.id) return false;
    if (other.type !== tx.type) return false;

    if (tx.installmentsCount && tx.installmentsCount > 1) {
      return (
        other.installmentsCount === tx.installmentsCount &&
        getBaseRecurringDescription(other.description) === baseDesc
      );
    }

    return (
      other.recurring &&
      other.description.trim().toLowerCase() === tx.description.trim().toLowerCase()
    );
  });
}

export function getFutureRelatedRecurringTransactions(
  tx: Transaction,
  allTransactions: Transaction[],
  defaultYear = 2026
): Transaction[] {
  const related = getRelatedRecurringTransactions(tx, allTransactions);
  const txYear = typeof tx.year === 'number' ? tx.year : defaultYear;
  const txMonthIdx = MONTHS.indexOf(tx.month);
  const txDay = parseInt(tx.dueDate, 10) || 1;

  return related.filter(other => {
    if (
      tx.installmentsCount &&
      tx.installmentsCount > 1 &&
      typeof tx.installmentNumber === 'number' &&
      typeof other.installmentNumber === 'number'
    ) {
      return other.installmentNumber > tx.installmentNumber;
    }

    const otherYear = typeof other.year === 'number' ? other.year : defaultYear;
    const otherMonthIdx = MONTHS.indexOf(other.month);
    const otherDay = parseInt(other.dueDate, 10) || 1;

    if (otherYear !== txYear) return otherYear > txYear;
    if (otherMonthIdx !== txMonthIdx) return otherMonthIdx > txMonthIdx;
    return otherDay > txDay;
  });
}
