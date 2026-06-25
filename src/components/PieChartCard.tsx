import { Expense } from '../types';
import { calculateCategoryTotals, formatCurrency } from '../utils/calculations';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface PieChartCardProps {
  expenses: Expense[];
  title: string;
}

export default function PieChartCard({ expenses, title }: PieChartCardProps) {
  const categoryData = calculateCategoryTotals(expenses);

  if (categoryData.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <h3 className="text-slate-200 font-bold text-sm mb-4">{title}</h3>
        <div className="h-56 flex items-center justify-center text-slate-500 text-sm">
          Nessun dato disponibile
        </div>
      </div>
    );
  }

  const pieData = categoryData.map((c) => ({
    name: c.category,
    value: c.total,
    color: c.color,
    percent: c.percent,
  }));

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
      <h3 className="text-slate-200 font-bold text-sm mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '12px',
              color: '#e2e8f0',
              fontSize: '13px',
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-2 mt-4">
        {categoryData.map((cat) => (
          <div key={cat.category} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: cat.color }}
            />
            <span className="text-slate-400 text-xs flex-1 truncate">
              {cat.category}
            </span>
            <span className="text-slate-300 text-xs font-semibold">
              {cat.percent.toFixed(1)}%
            </span>
            <span className="text-slate-500 text-xs">
              {formatCurrency(cat.total)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}