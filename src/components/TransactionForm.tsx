import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Transaction, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types';

interface TransactionFormProps {
  type: 'income' | 'expense';
  onSubmit: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

export default function TransactionForm({ type, onSubmit, onCancel }: TransactionFormProps) {
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    
    onSubmit({
      type,
      category,
      description,
      amount: parseFloat(amount),
      date,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Categoria</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                category === cat
                  ? type === 'income' 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' 
                    : 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Descrizione</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Dettagli della transazione..."
          className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Importo (€)</Label>
          <Input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
        <div>
          <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Data</Label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white mt-1 focus:border-amber-500"
            required
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className={`flex-1 py-6 font-bold uppercase tracking-wider text-sm ${
            type === 'income'
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }`}
        >
          Aggiungi {type === 'income' ? 'Entrata' : 'Spesa'}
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