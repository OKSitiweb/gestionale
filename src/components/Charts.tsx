import { Transaction } from '../types';
import {
  calculateCategoryTotals,
  formatCurrency,
  formatMonth,
  getMonthlyBreakdown,
} from '../utils/calculations';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';

interface PieChartCardProps {
  transactions: Transaction[];
  title: string;
}

export function PieChartCard({ transactions, title }: PieChartCardProps) {
  const categoryData = calculateCategoryTotals(transactions);

  if (categoryData.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <h3 className="text-slate-200 font-bold text-sm mb-4">{title}</h3>
        <div className="h-56 flex items-center justify-center text-slate-500 text-sm">
          Nessun dato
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
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {pieData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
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
            formatter={(v: number) => formatCurrency(v)}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-2 mt-3">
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

interface BarChartCardProps {
  transactions: Transaction[];
}

export function BarChartCard({ transactions }: BarChartCardProps) {
  const monthlyData = getMonthlyBreakdown(transactions);

  if (monthlyData.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <h3 className="text-slate-200 font-bold text-sm mb-4">
          Andamento Mensile
        </h3>
        <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
          Nessun dato
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
      <h3 className="text-slate-200 font-bold text-sm mb-4">
        Andamento Mensile
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="month"
            stroke="#94a3b8"
            fontSize={11}
            tickFormatter={(v) => {
              const m = v.split('-')[1];
              const short = [
                'Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu',
                'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic',
              ];
              return short[parseInt(m) - 1];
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
            formatter={(v: number) => formatCurrency(v)}
            labelFormatter={(l) => formatMonth(l)}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Bar
            dataKey="Entrate"
            name="Entrate"
            fill="#10b981"
            radius={[2, 2, 0, 0]}
          />
          <Bar
            dataKey="Uscite"
            name="Uscite"
            fill="#f43f5e"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}