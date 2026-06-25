import {
  Transaction,
  Investment,
  InvestmentProjection,
  EXPENSE_COLORS,
  INCOME_COLORS,
} from '../types';

export function calculateTotal(items: Transaction[]): number {
  if (!items) return 0;
  return items.reduce((sum, i) => sum + i.amount, 0);
}

export function filterByMonth(items: Transaction[], month: string): Transaction[] {
  if (!items) return [];
  return items.filter((i) => i.date.slice(0, 7) === month);
}

export function filterByType(items: Transaction[], type: TransactionType): Transaction[] {
  if (!items) return [];
  return items.filter((i) => i.type === type);
}

export function calculateCategoryTotals(
  items: Transaction[]
): { category: string; total: number; color: string; percent: number }[] {
  if (!items || items.length === 0) return [];
  const totals: Record<string, number> = {};
  items.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  const grandTotal = items.reduce((s, e) => s + e.amount, 0);
  return Object.entries(totals)
    .map(([category, total]) => {
      const color =
        items[0]?.type === 'expense'
          ? EXPENSE_COLORS[category as keyof typeof EXPENSE_COLORS] || '#64748b'
          : INCOME_COLORS[category as keyof typeof INCOME_COLORS] || '#64748b';
      return {
        category,
        total,
        color,
        percent: grandTotal > 0 ? (total / grandTotal) * 100 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function getAvailableMonths(items: Transaction[]): string[] {
  if (!items) return [];
  return Array.from(new Set(items.map((i) => i.date.slice(0, 7)))).sort().reverse();
}

export function formatCurrency(amount: number): string {
  if (amount == null) return '€ 0,00';
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function formatMonth(month: string): string {
  if (!month) return '';
  const [y, m] = month.split('-');
  const labels = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre',
  ];
  return `${labels[parseInt(m) - 1]} ${y}`;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function calculateCompoundInterest(investment: Investment): InvestmentProjection {
  const { initialAmount, annualRate, durationYears, compoundingFrequency } = investment;
  const nMap: Record<string, number> = {
    annually: 1, 'semi-annually': 2, quarterly: 4, monthly: 12, daily: 365,
  };
  const n = nMap[compoundingFrequency] || 12;
  const r = annualRate / 100;
  const finalValue = initialAmount * Math.pow(1 + r / n, n * durationYears);
  const totalInterest = finalValue - initialAmount;

  const yearlyBreakdown = [];
  for (let y = 1; y <= durationYears; y++) {
    const valueAtY = initialAmount * Math.pow(1 + r / n, n * y);
    yearlyBreakdown.push({ year: y, value: valueAtY, interest: valueAtY - initialAmount });
  }

  return { investment, finalValue, totalInterest, yearlyBreakdown };
}

export function getNetWorth(transactions: Transaction[], investments: Investment[]): number {
  const totalIncome = filterByType(transactions, 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filterByType(transactions, 'expense').reduce((s, t) => s + t.amount, 0);
  const investmentValue = investments.reduce((s, inv) => s + calculateCompoundInterest(inv).finalValue, 0);
  return totalIncome - totalExpense + investmentValue;
}

export function getMonthlyBreakdown(transactions: Transaction[]) {
  if (!transactions) return [];
  const months: Record<string, { income: number; expense: number }> = {};
  transactions.forEach((t) => {
    const key = t.date.slice(0, 7);
    if (!months[key]) months[key] = { income: 0, expense: 0 };
    if (t.type === 'income') months[key].income += t.amount;
    else months[key].expense += t.amount;
  });
  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      Entrate: data.income,
      Uscite: data.expense,
    }));
}