import { Expense, CATEGORY_COLORS } from '../types';
import { getMonthlyBreakdown, formatMonth, formatCurrency } from '../utils/calculations';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface BarChartCardProps {
  expenses: Expense[];
}

export default function BarChartCard({ expenses }: BarChartCardProps) {
  const monthlyData = getMonthlyBreakdown(expenses);

  if (monthlyData.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <h3 className="text-slate-200 font-bold text-sm mb-4">
          Andamento Mensile
        </h3>
        <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
          Nessun dato disponibile
        </div>
      </div>
    );
  }

  const categories = [...new Set(expenses.map((e) => e.category))];

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
      <h3 className="text-slate-200 font-bold text-sm mb-4">
        Andamento Mensile
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="month"
            stroke="#94a3b8"
            fontSize={11}
            tickFormatter={(v) => {
              const [y, m] = v.split('-');
              const labels = [
                'Gen','Feb','Mar','Apr','Mag','Giu',
                'Lug','Ago','Set','Ott','Nov','Dic',
              ];
              return labels[parseInt(m) - 1] + ' ' + y.slice(2);
            }}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={11}
            tickFormatter={(v) => `€${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '12px',
              color: '#e2e8f0',
              fontSize: '12px',
            }}
            formatter={(value: number) => formatCurrency(value)}
            labelFormatter={(label) => formatMonth(label)}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px' }}
          />
          {categories.map((cat) => (
            <Bar
              key={cat}
              dataKey={cat}
              name={cat}
              fill={CATEGORY_COLORS[cat]}
              stackId="a"
              radius={[2, 2, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}