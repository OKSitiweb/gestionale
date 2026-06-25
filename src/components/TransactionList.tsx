import {
  Transaction,
  EXPENSE_ICONS,
  INCOME_ICONS,
  EXPENSE_COLORS,
  INCOME_COLORS,
} from '../types';
import { formatCurrency, formatDate } from '../utils/calculations';
import { Trash } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export default function TransactionList({
  transactions,
  onDelete,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <p className="text-lg font-medium">Nessun movimento</p>
        <p className="text-sm mt-1">Aggiungi il primo movimento per iniziare</p>
      </div>
    );
  }

  let lastDate = '';
  return (
    <div className="space-y-1">
      {transactions.map((t) => {
        const showDate = t.date !== lastDate;
        lastDate = t.date;
        const isExpense = t.type === 'expense';
        const icons = isExpense ? EXPENSE_ICONS : INCOME_ICONS;
        const colors = isExpense ? EXPENSE_COLORS : INCOME_COLORS;
        const icon = icons[t.category as keyof typeof icons] || '📌';
        const color = colors[t.category as keyof typeof colors] || '#64748b';

        return (
          <div key={t.id}>
            {showDate && (
              <div className="pt-4 pb-2 px-1">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  {formatDate(t.date)}
                </span>
              </div>
            )}
            <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 group hover:border-slate-500 transition-all">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                style={{ backgroundColor: color + '22' }}
              >
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-200 text-sm font-medium truncate">
                  {t.description}
                </p>
                <p className="text-slate-500 text-xs">{t.category}</p>
              </div>
              <span
                className={`font-bold text-sm shrink-0 ${
                  isExpense ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {isExpense ? '-' : '+'}
                {formatCurrency(t.amount)}
              </span>
              <button
                onClick={() => onDelete(t.id)}
                className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100 shrink-0 ml-1"
                title="Elimina"
              >
                <Trash className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}