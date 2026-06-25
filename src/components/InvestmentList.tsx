import { Investment } from '../types';
import { calculateCompoundInterest, formatCurrency } from '../utils/calculations';
import { Trash } from 'lucide-react';

interface InvestmentListProps {
  investments: Investment[];
  onDelete: (id: string) => void;
}

export default function InvestmentList({ investments, onDelete }: InvestmentListProps) {
  if (investments.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        Nessun investimento registrato
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {investments.map((inv) => {
        const projection = calculateCompoundInterest(inv);
        return (
          <div
            key={inv.id}
            className="bg-slate-800 border border-slate-700 rounded-xl p-4 group hover:border-slate-500 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="text-slate-200 font-bold text-sm">{inv.name}</h4>
                <p className="text-slate-500 text-xs mt-0.5">
                  Tasso {inv.annualRate}% · {inv.durationYears} anni ·{' '}
                  {inv.compoundingFrequency}
                </p>
              </div>
              <button
                onClick={() => onDelete(inv.id)}
                className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
                title="Elimina"
              >
                <Trash className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Capitale</p>
                <p className="text-slate-300 font-bold text-sm">
                  {formatCurrency(inv.initialAmount)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Valore Finale</p>
                <p className="text-emerald-400 font-bold text-sm">
                  {formatCurrency(projection.finalValue)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Interessi</p>
                <p className="text-sky-400 font-bold text-sm">
                  {formatCurrency(projection.totalInterest)}
                </p>
              </div>
            </div>
            <div className="mt-3 h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-600 to-emerald-500 rounded-full"
                style={{
                  width: `${Math.min(
                    (projection.totalInterest / projection.finalValue) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-slate-600 text-xs">0%</span>
              <span className="text-slate-500 text-xs">
                Rendimento:{' '}
                {((projection.totalInterest / inv.initialAmount) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}