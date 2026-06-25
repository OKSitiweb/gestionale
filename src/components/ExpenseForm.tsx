import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Expense, CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../types';
import { generateId } from '../utils/calculations';
import { Plus } from 'lucide-react';

interface ExpenseFormProps {
  onAdd: (expense: Expense) => void;
}

export default function ExpenseForm({ onAdd }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category || !date) return;
    onAdd({
      id: generateId(),
      description,
      amount: parseFloat(amount),
      category: category as Expense['category'],
      date,
    });
    setDescription('');
    setAmount('');
    setCategory('');
    setDate(new Date().toISOString().slice(0, 10));
    setIsOpen(false);
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-600 flex items-center justify-center">
            <Plus className="w-4 h-4 text-white" />
          </div>
          <span className="text-slate-200 font-semibold text-sm">
            Aggiungi Spesa
          </span>
        </div>
        <span
          className={`text-slate-500 transition-transform duration-300 text-xl ${
            isOpen ? 'rotate-45' : ''
          }`}
        >
          +
        </span>
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-4">
          <div className="h-px bg-slate-700 mb-2" />
          <div>
            <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
              Categoria
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-200 h-11">
                <SelectValue placeholder="Seleziona..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {CATEGORIES.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="text-slate-200 focus:bg-slate-600 focus:text-slate-100"
                  >
                    <span className="flex items-center gap-2">
                      <span>{CATEGORY_ICONS[cat]}</span>
                      <span>{cat}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
              Descrizione
            </Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Es. Cena con amici"
              className="bg-slate-700 border-slate-600 text-slate-200 h-11"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Importo (€)
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-slate-700 border-slate-600 text-slate-200 h-11 font-bold"
                required
              />
            </div>
            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Data
              </Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-slate-700 border-slate-600 text-slate-200 h-11"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white h-11 font-bold uppercase tracking-wider text-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Registra Spesa
          </Button>
        </form>
      )}
    </div>
  );
}