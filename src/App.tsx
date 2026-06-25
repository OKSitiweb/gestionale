import { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import TransactionForm from './components/TransactionForm';
import InvestmentForm from './components/InvestmentForm';
import DataManager from './components/DataManager';
import LockScreen from './components/LockScreen';
import { FamilyWealthData, Transaction, Investment } from './types';
import { defaultData, calculateCompoundInterest } from './utils/fileDatabase';
import { getStoredPin, removeStoredPin, removeRecoveryEmail, removeBiometricCredId } from './utils/auth';
import { Plus, TrendingUp, ArrowDownCircle, ArrowUpCircle, Database, X, Trash, Home, ChevronRight, LogOut, Fingerprint, Mail } from 'lucide-react';

type View = 'dashboard' | 'add-income' | 'add-expense' | 'add-investment' | 'data';

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [data, setData] = useState<FamilyWealthData>(() => {
    const saved = localStorage.getItem('patrimonio-famigliare');
    return saved ? JSON.parse(saved) : defaultData;
  });
  const [view, setView] = useState<View>('dashboard');

  useEffect(() => {
    localStorage.setItem('patrimonio-famigliare', JSON.stringify(data));
  }, [data]);

  if (!isUnlocked) {
    return <LockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const totalIncome = data.transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = data.transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  const totalInvested = data.investments.reduce((sum, i) => sum + i.initialAmount, 0);
  const totalFutureValue = data.investments.reduce((sum, i) => sum + calculateCompoundInterest(i.initialAmount, i.annualRate, i.durationYears, i.compoundingFreq), 0);
  const totalInterest = totalFutureValue - totalInvested;

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = { ...transaction, id: crypto.randomUUID() };
    setData(prev => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions],
      lastModified: new Date().toISOString(),
    }));
    setView('dashboard');
  };

  const addInvestment = (investment: Omit<Investment, 'id'>) => {
    const newInvestment: Investment = { ...investment, id: crypto.randomUUID() };
    setData(prev => ({
      ...prev,
      investments: [newInvestment, ...prev.investments],
      lastModified: new Date().toISOString(),
    }));
    setView('dashboard');
  };

  const deleteTransaction = (id: string) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
      lastModified: new Date().toISOString(),
    }));
  };

  const deleteInvestment = (id: string) => {
    setData(prev => ({
      ...prev,
      investments: prev.investments.filter(i => i.id !== id),
      lastModified: new Date().toISOString(),
    }));
  };

  const handleDataImported = (importedData: FamilyWealthData) => {
    setData(importedData);
  };

  const handleClearData = () => {
    setData(defaultData);
  };

  const handleLockApp = () => {
    setIsUnlocked(false);
  };

  const handleResetPin = () => {
    if (window.confirm('Vuoi davvero resettare il PIN? Dovrai crearne uno nuovo al prossimo accesso.')) {
      removeStoredPin();
      removeRecoveryEmail();
      removeBiometricCredId();
      setIsUnlocked(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-slate-900" />
            </div>
            <h1 className="text-lg font-black tracking-tight">PATRIMONIO</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleLockApp} className="text-slate-400 hover:text-amber-500 transition-colors" title="Blocca App">
              <LogOut className="w-5 h-5" />
            </button>
            <button onClick={() => setView('data')} className="text-slate-400 hover:text-amber-500 transition-colors" title="Database">
              <Database className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        {view === 'dashboard' && (
          <div className="space-y-6 animate-in">
            {/* Balance Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Patrimonio Netto</p>
              <p className={`text-4xl font-black mt-2 ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatCurrency(balance)}
              </p>
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-emerald-900/20 rounded-xl p-3 border border-emerald-800/30">
                  <div className="flex items-center gap-2 mb-1">
                    <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 text-xs uppercase tracking-wider font-bold">Entrate</span>
                  </div>
                  <p className="text-emerald-300 font-bold text-lg">{formatCurrency(totalIncome)}</p>
                </div>
                <div className="bg-rose-900/20 rounded-xl p-3 border border-rose-800/30">
                  <div className="flex items-center gap-2 mb-1">
                    <ArrowDownCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-400 text-xs uppercase tracking-wider font-bold">Spese</span>
                  </div>
                  <p className="text-rose-300 font-bold text-lg">{formatCurrency(totalExpenses)}</p>
                </div>
              </div>
            </div>

            {/* Investments Summary */}
            <div className="bg-amber-900/10 border border-amber-800/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-amber-400" />
                <h2 className="text-amber-400 text-xs uppercase tracking-widest font-bold">Investimenti</h2>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">Capitale</p>
                  <p className="text-white font-bold text-sm mt-1">{formatCurrency(totalInvested)}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">Interessi</p>
                  <p className="text-emerald-400 font-bold text-sm mt-1">+{formatCurrency(totalInterest)}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">Valore Finale</p>
                  <p className="text-amber-300 font-bold text-sm mt-1">{formatCurrency(totalFutureValue)}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-3">
              <button onClick={() => setView('add-income')} className="bg-emerald-900/20 border border-emerald-800/30 rounded-xl p-4 flex flex-col items-center gap-2 hover:bg-emerald-900/40 transition-colors">
                <ArrowUpCircle className="w-6 h-6 text-emerald-400" />
                <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Entrata</span>
              </button>
              <button onClick={() => setView('add-expense')} className="bg-rose-900/20 border border-rose-800/30 rounded-xl p-4 flex flex-col items-center gap-2 hover:bg-rose-900/40 transition-colors">
                <ArrowDownCircle className="w-6 h-6 text-rose-400" />
                <span className="text-rose-400 text-xs font-bold uppercase tracking-wider">Spesa</span>
              </button>
              <button onClick={() => setView('add-investment')} className="bg-amber-900/20 border border-amber-800/30 rounded-xl p-4 flex flex-col items-center gap-2 hover:bg-amber-900/40 transition-colors">
                <TrendingUp className="w-6 h-6 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">Investi</span>
              </button>
            </div>

            {/* Recent Transactions */}
            <div>
              <h3 className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-3">Transazioni Recenti</h3>
              {data.transactions.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
                  <p className="text-slate-600 text-sm">Nessuna transazione registrata</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.transactions.slice(0, 10).map(t => (
                    <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between group">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            t.type === 'income' ? 'bg-emerald-900/50 text-emerald-400' : 'bg-rose-900/50 text-rose-400'
                          }`}>
                            {t.category}
                          </span>
                          <span className="text-slate-600 text-xs">{new Date(t.date).toLocaleDateString('it-IT')}</span>
                        </div>
                        <p className="text-slate-300 text-sm mt-1 truncate">{t.description || 'Nessuna descrizione'}</p>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className={`font-bold text-sm whitespace-nowrap ${
                          t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                        <button onClick={() => deleteTransaction(t.id)} className="text-slate-700 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Investments List */}
            {data.investments.length > 0 && (
              <div>
                <h3 className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-3">Investimenti Attivi</h3>
                <div className="space-y-2">
                  {data.investments.map(inv => {
                    const futureValue = calculateCompoundInterest(inv.initialAmount, inv.annualRate, inv.durationYears, inv.compoundingFreq);
                    const interest = futureValue - inv.initialAmount;
                    return (
                      <div key={inv.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 group">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="text-white font-bold text-sm">{inv.name}</h4>
                            <span className="text-amber-400/70 text-xs uppercase tracking-wider">{inv.type}</span>
                          </div>
                          <button onClick={() => deleteInvestment(inv.id)} className="text-slate-700 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-3">
                          <div>
                            <p className="text-slate-600 text-xs">Capitale</p>
                            <p className="text-white text-xs font-bold">{formatCurrency(inv.initialAmount)}</p>
                          </div>
                          <div>
                            <p className="text-slate-600 text-xs">Interessi</p>
                            <p className="text-emerald-400 text-xs font-bold">+{formatCurrency(interest)}</p>
                          </div>
                          <div>
                            <p className="text-slate-600 text-xs">Finale</p>
                            <p className="text-amber-300 text-xs font-bold">{formatCurrency(futureValue)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                          <span>Tasso: {inv.annualRate}%</span>
                          <span>Durata: {inv.durationYears} anni</span>
                          <span className="capitalize">Cap: {inv.compoundingFreq === 'monthly' ? 'Mensile' : inv.compoundingFreq === 'quarterly' ? 'Trimestrale' : 'Annuale'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'add-income' && (
          <div className="animate-in">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span className="text-sm font-bold uppercase tracking-wider">Torna alla Dashboard</span>
            </button>
            <h2 className="text-2xl font-black text-emerald-400 mb-6">Nuova Entrata</h2>
            <TransactionForm type="income" onSubmit={addTransaction} onCancel={() => setView('dashboard')} />
          </div>
        )}

        {view === 'add-expense' && (
          <div className="animate-in">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span className="text-sm font-bold uppercase tracking-wider">Torna alla Dashboard</span>
            </button>
            <h2 className="text-2xl font-black text-rose-400 mb-6">Nuova Spesa</h2>
            <TransactionForm type="expense" onSubmit={addTransaction} onCancel={() => setView('dashboard')} />
          </div>
        )}

        {view === 'add-investment' && (
          <div className="animate-in">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span className="text-sm font-bold uppercase tracking-wider">Torna alla Dashboard</span>
            </button>
            <h2 className="text-2xl font-black text-amber-400 mb-6">Nuovo Investimento</h2>
            <InvestmentForm onSubmit={addInvestment} onCancel={() => setView('dashboard')} />
          </div>
        )}

        {view === 'data' && (
          <div className="animate-in">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span className="text-sm font-bold uppercase tracking-wider">Torna alla Dashboard</span>
            </button>
            <DataManager data={data} onDataImported={handleDataImported} onClearData={handleClearData} />
            
            {/* Security Management inside Data view */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mt-6">
              <h3 className="text-slate-200 font-bold text-base mb-4">Gestione Sicurezza</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleLockApp} className="bg-slate-700 hover:bg-slate-600 text-white py-4 text-xs font-bold uppercase tracking-wider">
                  <LogOut className="w-4 h-4 mr-2" />
                  Blocca Ora
                </Button>
                <Button onClick={handleResetPin} className="bg-rose-900/30 hover:bg-rose-900/50 text-rose-400 border border-rose-800/30 py-4 text-xs font-bold uppercase tracking-wider">
                  <Trash className="w-4 h-4 mr-2" />
                  Reset Sicurezza
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-50">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-around">
          <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 ${view === 'dashboard' ? 'text-amber-400' : 'text-slate-600'}`}>
            <Home className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Home</span>
          </button>
          <button onClick={() => setView('add-income')} className={`flex flex-col items-center gap-1 ${view === 'add-income' ? 'text-emerald-400' : 'text-slate-600'}`}>
            <ArrowUpCircle className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Entrate</span>
          </button>
          <button onClick={() => setView('add-expense')} className={`flex flex-col items-center gap-1 ${view === 'add-expense' ? 'text-rose-400' : 'text-slate-600'}`}>
            <ArrowDownCircle className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Spese</span>
          </button>
          <button onClick={() => setView('add-investment')} className={`flex flex-col items-center gap-1 ${view === 'add-investment' ? 'text-amber-400' : 'text-slate-600'}`}>
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Investi</span>
          </button>
          <button onClick={() => setView('data')} className={`flex flex-col items-center gap-1 ${view === 'data' ? 'text-sky-400' : 'text-slate-600'}`}>
            <Database className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Dati</span>
          </button>
        </div>
      </nav>
    </div>
  );
}