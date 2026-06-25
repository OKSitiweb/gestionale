import { Transaction, Investment } from '../types';
import { generateId } from './calculations';

export function generateSampleTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  const now = new Date();

  const expenses: { desc: string; cat: any; min: number; max: number }[] = [
    { desc: 'Spesa settimanale', cat: 'Cibo', min: 40, max: 120 },
    { desc: 'Cena al ristorante', cat: 'Cibo', min: 25, max: 80 },
    { desc: 'Benzina', cat: 'Trasporti', min: 30, max: 70 },
    { desc: 'Abbonamento bus', cat: 'Trasporti', min: 35, max: 35 },
    { desc: 'Netflix', cat: 'Intrattenimento', min: 13, max: 13 },
    { desc: 'Cinema', cat: 'Intrattenimento', min: 10, max: 20 },
    { desc: 'Affitto mensile', cat: 'Affitto', min: 650, max: 650 },
    { desc: 'Bolletta luce', cat: 'Utenze', min: 50, max: 120 },
    { desc: 'Farmacia', cat: 'Salute', min: 10, max: 45 },
    { desc: 'Palestra', cat: 'Salute', min: 30, max: 30 },
    { desc: 'Vestiti', cat: 'Shopping', min: 25, max: 100 },
  ];

  const incomes: { desc: string; cat: any; min: number; max: number }[] = [
    { desc: 'Stipendio mensile', cat: 'Stipendio', min: 1800, max: 1800 },
    { desc: 'Progetto freelance', cat: 'Freelance', min: 200, max: 600 },
    { desc: 'Dividendi azioni', cat: 'Dividendi', min: 50, max: 150 },
  ];

  for (let m = 0; m < 6; m++) {
    incomes.forEach((item) => {
      const day = 1 + Math.floor(Math.random() * 5);
      const d = new Date(now.getFullYear(), now.getMonth() - m, day);
      transactions.push({
        id: generateId(),
        description: item.desc,
        amount: Math.round((item.min + Math.random() * (item.max - item.min)) * 100) / 100,
        category: item.cat,
        type: 'income',
        date: d.toISOString().slice(0, 10),
      });
    });
    const count = 8 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const item = expenses[Math.floor(Math.random() * expenses.length)];
      const day = 1 + Math.floor(Math.random() * 28);
      const d = new Date(now.getFullYear(), now.getMonth() - m, day);
      transactions.push({
        id: generateId(),
        description: item.desc,
        amount: Math.round((item.min + Math.random() * (item.max - item.min)) * 100) / 100,
        category: item.cat,
        type: 'expense',
        date: d.toISOString().slice(0, 10),
      });
    }
  }
  return transactions.sort((a, b) => b.date.localeCompare(a.date));
}

export function generateSampleInvestments(): Investment[] {
  return [
    {
      id: generateId(), name: 'Conto Deposito', initialAmount: 10000,
      annualRate: 3.5, startDate: '2023-01-15', durationYears: 5,
      compoundingFrequency: 'annually',
    },
    {
      id: generateId(), name: 'ETF Mondo', initialAmount: 5000,
      annualRate: 7.5, startDate: '2022-06-01', durationYears: 10,
      compoundingFrequency: 'monthly',
    },
    {
      id: generateId(), name: 'BTP 2026', initialAmount: 8000,
      annualRate: 4.2, startDate: '2023-03-10', durationYears: 3,
      compoundingFrequency: 'semi-annually',
    },
  ];
}