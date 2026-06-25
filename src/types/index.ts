export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  date: string;
}

export interface Investment {
  id: string;
  name: string;
  type: string;
  initialAmount: number;
  annualRate: number;
  startDate: string;
  durationYears: number;
  compoundingFreq: 'monthly' | 'quarterly' | 'annual';
}

export interface FamilyWealthData {
  transactions: Transaction[];
  investments: Investment[];
  lastModified: string;
}

export const INCOME_CATEGORIES = [
  'Stipendio',
  'Freelance',
  'Affitti',
  'Dividendi',
  'Vendite',
  'Altro'
];

export const EXPENSE_CATEGORIES = [
  'Affitto / Mutuo',
  'Alimentari',
  'Utenze',
  'Trasporti',
  'Assicurazioni',
  'Sanità',
  'Educazione',
  'Svago',
  'Altro'
];

export const INVESTMENT_TYPES = [
  'Conto Deposito',
  'Titoli di Stato',
  'Azioni',
  'ETF',
  'Criptovalute',
  'Immobiliare',
  'Altro'
];