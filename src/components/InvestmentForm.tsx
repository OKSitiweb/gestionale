import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Investment, INVESTMENT_TYPES } from '../types';

interface InvestmentFormProps {
  onSubmit: (investment: Omit<Investment, 'id'>) => void;
  onCancel: () => void;
}

export default function InvestmentForm({ onSubmit, onCancel }: InvestmentFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState(INVESTMENT_TYPES[0]);
  const [initialAmount, setInitialAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationYears, setDurationYears] = useState('');
  const [compoundingFreq, setCompoundingFreq] = useState<'monthly' | 'quarterly' | 'annual'>('monthly');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialAmount || parseFloat(initialAmount) <= 0) return;

    onSubmit({
      name,
      type,
      initialAmount: parseFloat(initialAmount),
      annualRate: parseFloat(annualRate) || 0,
      startDate,
      durationYears: parseInt(durationYears) || 1,
      compoundingFreq,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Nome Investimento</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Es. Bot 2024, ETF MSCI World..."
          className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
          required
        />
      </div>

      <div>
        <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Tipo</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {INVESTMENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                type === t
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Capitale Iniziale (€)</Label>
          <Input
            type="number"
            step="0.01"
            min="0.01"
            value={initialAmount}
            onChange={(e) => setInitialAmount(e.target.value)}
            placeholder="0.00"
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Tasso Annuo (%)</Label>
          <Input
            type="number"
            step="0.01"
            value={annualRate}
            onChange={(e) => setAnnualRate(e.target.value)}
            placeholder="3.5"
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Data Inizio</Label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Durata (Anni)</Label>
          <Input
            type="number"
            min="1"
            value={durationYears}
            onChange={(e) => setDurationYears(e.target.value)}
            placeholder="5"
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
      </div>

      <div>
        <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Frequenza Capitalizzazione</Label>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {(['monthly', 'quarterly', 'annual'] as const).map((freq) => (
            <button
              key={freq}
              type="button"
              onClick={() => setCompoundingFreq(freq)}
              className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                compoundingFreq === freq
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {freq === 'monthly' ? 'Mensile' : freq === 'quarterly' ? 'Trimestrale' : 'Annuale'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className="flex-1 py-6 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase tracking-wider text-sm"
        >
          Aggiungi Investimento
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          className="flex-1 py-6 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          Annulla
        </Button>
      </div>
    </form>
  );
}