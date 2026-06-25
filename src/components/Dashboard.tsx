import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Transaction, Investment } from '../types';
import {
  calculateBalance,
  calculateTotalIncome,
  calculateTotalExpenses,
  calculateTotalInvestedValue,
  calculateNetWorth,
  formatCurrency,
  getMonthlyData,
} from '../utils/calculations';
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';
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

interface DashboardProps {
  transactions: Transaction[];
  investments: Investment[];
}

export default function Dashboard({
  transactions,
  investments,
}: DashboardProps) {
  const balance = calculateBalance(transactions);
  const totalIncome = calculateTotalIncome(transactions);
  const totalExpenses = calculateTotalExpenses(transactions);
  const totalInvested = calculateTotalInvestedValue(investments);
  const netWorth = calculateNetWorth(transactions, investments);
  const monthlyData = getMonthlyData(transactions);

  const stats = [
    {
      title: 'Patrimonio Netto',
      value: netWorth,
      icon: Wallet,
      color: 'bg-emerald-600',
      textColor: 'text-emerald-400',
    },
    {
      title: 'Saldo Conto',
      value: balance,
      icon: PiggyBank,
      color: 'bg-sky-600',
      textColor: 'text-sky-400',
    },
    {
      title: 'Totale Entrate',
      value: totalIncome,
      icon: TrendingUp,
      color: 'bg-teal-600',
      textColor: 'text-teal-400',
    },
    {
      title: 'Totale Uscite',
      value: totalExpenses,
      icon: TrendingDown,
      color: 'bg-rose-600',
      textColor: 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className="bg-slate-800 border-slate-700 overflow-hidden relative"
          >
            <div
              className={`absolute top-0 left-0 w-1 h-full ${stat.color}`}
            />
            <CardHeader className="pb-2 pl-4">
              <CardTitle className="text-slate-400 text-xs font-medium uppercase tracking-wider flex items-center gap-2">
                <stat.icon className="w-3.5 h-3.5" />
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pl-4 pb-4">
              <p className={`text-2xl font-bold ${stat.textColor}`}>
                {formatCurrency(stat.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 text-base">
              Andamento Mensile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="month"
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(v) => {
                      const [, m] = v.split('-');
                      const months = [
                        'Gen','Feb','Mar','Apr','Mag','Giu',
                        'Lug','Ago','Set','Ott','Nov','Dic',
                      ];
                      return `${months[parseInt(m) - 1]}`;
                    }}
                  />
                  <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `€${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                      color: '#e2e8f0',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => {
                      const [y, m] = label.split('-');
                      const months = [
                        'Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno',
                        'Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre',
                      ];
                      return `${months[parseInt(m) - 1]} ${y}`;
                    }}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Entrate" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Uscite" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                Aggiungi transazioni per vedere il grafico
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 text-base">
              Investimenti
            </CardTitle>
          </CardHeader>
          <CardContent>
            {investments.length > 0 ? (
              <div className="space-y-3">
                {investments.map((inv) => {
                  const futureValue =
                    inv.initialAmount *
                    Math.pow(
                      1 +
                        inv.annualRate /
                          100 /
                          (inv.compoundingFrequency === 'monthly'
                            ? 12
                            : inv.compoundingFrequency === 'quarterly'
                            ? 4
                            : 1),
                      (inv.compoundingFrequency === 'monthly'
                        ? 12
                        : inv.compoundingFrequency === 'quarterly'
                        ? 4
                        : 1) * inv.durationYears
                    );
                  const gain = futureValue - inv.initialAmount;
                  return (
                    <div
                      key={inv.id}
                      className="border border-slate-600 rounded-lg p-3"
                      style={{ backgroundColor: '#1e293b' }}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-slate-200 font-medium text-sm">
                            {inv.name}
                          </p>
                          <p className="text-slate-500 text-xs mt-0.5">
                            {inv.annualRate}% annuo · {inv.durationYears} anni ·{' '}
                            {inv.compoundingFrequency === 'monthly'
                              ? 'Mensile'
                              : inv.compoundingFrequency === 'quarterly'
                              ? 'Trimestrale'
                              : 'Annuale'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-emerald-400 font-bold text-sm">
                            {formatCurrency(futureValue)}
                          </p>
                          <p className="text-emerald-500 text-xs">
                            +{formatCurrency(gain)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="border-t border-slate-600 pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm font-medium">
                      Totale Investimenti
                    </span>
                    <span className="text-emerald-400 font-bold">
                      {formatCurrency(totalInvested)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                Aggiungi investimenti per vedere il riepilogo
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}