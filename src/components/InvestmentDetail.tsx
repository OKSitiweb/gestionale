import { Investment } from '../types';
import {
  calculateInvestmentFutureValue,
  calculateInvestmentProjections,
  formatCurrency,
} from '../utils/calculations';
import { Trash, TrendingUp } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface InvestmentDetailProps {
  investment: Investment;
  onDelete: (id: string) => void;
}

export default function InvestmentDetail({
  investment,
  onDelete,
}: InvestmentDetailProps) {
  const futureValue = calculateInvestmentFutureValue(investment);
  const gain = futureValue - investment.initialAmount;
  const gainPercent = (gain / investment.initialAmount) * 100;
  const projections = calculateInvestmentProjections(investment);

  const freqLabel =
    investment.compoundingFrequency === 'monthly'
      ? 'Mensile'
      : investment.compoundingFrequency === 'quarterly'
      ? 'Trimestrale'
      : 'Annuale';

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-slate-100 font-bold text-lg">
              {investment.name}
            </h3>
            <p className="text-slate-500 text-xs mt-1">
              {investment.annualRate}% annuo · {investment.durationYears} anni ·
              Capitalizzazione {freqLabel}
            </p>
          </div>
          <button
            onClick={() => onDelete(investment.id)}
            className="text-slate-600 hover:text-rose-400 transition-colors p-1"
            title="Elimina"
          >
            <Trash className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-5">
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Capitale
            </p>
            <p className="text-slate-300 font-bold text-sm">
              {formatCurrency(investment.initialAmount)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Valore Futuro
            </p>
            <p className="text-emerald-400 font-bold text-sm">
              {formatCurrency(futureValue)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Rendimento
            </p>
            <p className="text-amber-400 font-bold text-sm">
              +{gainPercent.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Proiezione
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={projections}>
              <defs>
                <linearGradient id={`grad-${investment.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="year"
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => `Anno ${v}`}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '12px',
                }}
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'value' ? 'Valore' : 'Interessi Totali',
                ]}
                labelFormatter={(label) => `Anno ${label}`}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#f59e0b"
                strokeWidth={2}
                fill={`url(#grad-${investment.id})`}
                name="value"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4">
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
            Riepilogo Annuale
          </p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {projections.slice(1).map((p) => (
              <div
                key={p.year}
                className="flex items-center justify-between text-xs py-1.5 px-2 rounded bg-slate-900"
              >
                <span className="text-slate-400">Anno {p.year}</span>
                <span className="text-slate-300 font-medium">
                  {formatCurrency(p.value)}
                </span>
                <span className="text-emerald-500">
                  +{formatCurrency(p.totalInterest)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}