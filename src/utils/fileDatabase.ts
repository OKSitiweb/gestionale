import { FamilyWealthData } from '../types';

export const defaultData: FamilyWealthData = {
  transactions: [],
  investments: [],
  lastModified: new Date().toISOString(),
};

export function exportToFile(data: FamilyWealthData): void {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `patrimonio-famigliare-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importFromFile(): Promise<FamilyWealthData> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) {
        reject(new Error('Nessun file selezionato'));
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content) as FamilyWealthData;
          
          if (!data.transactions || !data.investments) {
            throw new Error('Formato file non valido');
          }
          
          data.lastModified = new Date().toISOString();
          resolve(data);
        } catch (err) {
          reject(new Error('File JSON non valido o corrotto'));
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  });
}

export function calculateCompoundInterest(
  principal: number,
  annualRate: number,
  years: number,
  frequency: 'monthly' | 'quarterly' | 'annual'
): number {
  const n = frequency === 'monthly' ? 12 : frequency === 'quarterly' ? 4 : 1;
  const r = annualRate / 100;
  const amount = principal * Math.pow(1 + r / n, n * years);
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}