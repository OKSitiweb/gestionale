import { Expense, CATEGORY_COLORS, CATEGORY_ICONS } from '../types';
import { formatCurrency, formatDate } from '../utils/calculations';
import { Trash } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <p className="text-lg font-medium">Nessuna spesa registrata</p>
        <p className="text-sm mt-1">Aggiungi la tua prima spesa per iniziare</p>
      </div>
    );
  }

  let lastDate = '';

  return (
    <div className="space-y-1">
      {expenses.map((expense) => {
        const showDate = expense.date !== lastDate;
        lastDate = expense.date;
        return (
          <div key={expense.id}>
            {showDate && (
              <div className="pt-4 pb-2 px-1">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  {formatDate(expense.date)}
                </span>
              </div>
            )}
            <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 group hover:border-slate-500 transition-all">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[expense.category] + '22' }}
              >
                {CATEGORY_ICONS[expense.category]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-200 text-sm font-medium truncate">
                  {expense.description}
                </p>
                <p className="text-slate-500 text-xs">{expense.category}</p>
              </div>
              <span className="text-slate-100 font-bold text-sm shrink-0">
                -{formatCurrency(expense.amount)}
              </span>
              <button
                onClick={() => onDelete(expense.id)}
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