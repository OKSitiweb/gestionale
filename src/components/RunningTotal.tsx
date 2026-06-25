import { Transaction, Investment } from '../types';
import {
  calculateTotal,
  filterByType,
  filterByMonth,
  formatCurrency,
  calculateCompoundInterest,
  getNetWorth,
} from '../utils/calculations';

interface RunningTotalProps {
  transactions: Transaction[];
  investments: Investment[];
  selectedMonth: string;
}

export default function RunningTotal({
  transactions,
  investments,
  selectedMonth,
}: RunningTotalProps) {
  const monthTx = filterByMonth(transactions, selectedMonth);
  const monthIncome = calculateTotal(filterByType(monthTx, 'income'));
  const monthExpense = calculateTotal(filterByType(monthTx, 'expense'));
  const monthBalance = monthIncome - monthExpense;
  const allIncome = calculateTotal(filterByType(transactions, 'income'));
  const allExpense = calculateTotal(filterByType(transactions, 'expense'));
  const netWorth = getNetWorth(transactions, investments);
  const investmentValue = investments.reduce(
    (s, inv) => s + calculateCompoundInterest(inv).finalValue,
    0
  );

  const stats = [
    {
      label: 'Entrate Mese',
      value: monthIncome,
      textColor: 'text-emerald-400',
    },
    {
      label: 'Uscite Mese',
      value: monthExpense,
      textColor: 'text-rose-400',
    },
    {
      label: 'Bilancio Mese',
      value: monthBalance,
      textColor: monthBalance >= 0 ? 'text-sky-400' : 'text-amber-400',
    },
    {
      label: 'Patrimonio Netto',
      value: netWorth,
      textColor: 'text-amber-400',
    },
    {
      label: 'Totale Entrate',
      value: allIncome,
      textColor: 'text-emerald-400',
    },
    {
      label: 'Totale Uscite',
      value: allExpense,
      textColor: 'text-rose-400',
    },
    {
      label: 'Valore Investimenti',
      value: investmentValue,
      textColor: 'text-sky-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-slate-500 transition-all"
        >
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
            {stat.label}
          </p>
          <p className={`font-bold text-lg ${stat.textColor}`}>
            {formatCurrency(stat.value)}
          </p>
        </div>
      ))}
    </div>
  );
}