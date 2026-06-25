import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonth } from '../utils/calculations';

interface MonthSelectorProps {
  months: string[];
  selected: string;
  onSelect: (month: string) => void;
}

export default function MonthSelector({
  months,
  selected,
  onSelect,
}: MonthSelectorProps) {
  const currentIndex = months.indexOf(selected);

  return (
    <div className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
      <button
        onClick={() =>
          currentIndex < months.length - 1 && onSelect(months[currentIndex + 1])
        }
        disabled={currentIndex >= months.length - 1}
        className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 hover:bg-slate-600 disabled:opacity-30 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <div className="text-center">
        <p className="text-slate-100 font-bold text-sm">
          {formatMonth(selected)}
        </p>
        <p className="text-slate-500 text-xs">Mese selezionato</p>
      </div>
      <button
        onClick={() =>
          currentIndex > 0 && onSelect(months[currentIndex - 1])
        }
        disabled={currentIndex <= 0}
        className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 hover:bg-slate-600 disabled:opacity-30 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}