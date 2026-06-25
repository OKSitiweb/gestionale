import { Button } from '../components/ui/button';
import { FamilyWealthData } from '../types';
import { exportToFile, importFromFile } from '../utils/fileDatabase';
import { Download, Upload, Trash } from 'lucide-react';

interface DataManagerProps {
  data: FamilyWealthData;
  onDataImported: (data: FamilyWealthData) => void;
  onClearData: () => void;
}

export default function DataManager({ data, onDataImported, onClearData }: DataManagerProps) {
  const handleImport = async () => {
    try {
      const imported = await importFromFile();
      onDataImported(imported);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleExport = () => {
    exportToFile(data);
  };

  const handleClear = () => {
    if (window.confirm('Sei sicuro di voler cancellare tutti i dati? Questa azione non può essere annullata.')) {
      onClearData();
    }
  };

  const lastModified = data.lastModified ? new Date(data.lastModified).toLocaleString('it-IT') : 'Mai';

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h3 className="text-slate-200 font-bold text-base mb-1">Database File</h3>
        <p className="text-slate-500 text-sm mb-4">
          I dati vengono salvati in un file JSON che puoi esportare e importare come backup. Trattalo come il tuo database portatile: salvalo su Google Drive, Dropbox o ovunque preferisci.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <Button onClick={handleExport} className="bg-sky-700 hover:bg-sky-800 text-white py-6 text-sm font-bold uppercase tracking-wider">
            <Download className="w-5 h-5 mr-2" />
            Esporta Database
          </Button>
          <Button onClick={handleImport} className="bg-amber-700 hover:bg-amber-800 text-white py-6 text-sm font-bold uppercase tracking-wider">
            <Upload className="w-5 h-5 mr-2" />
            Importa Database
          </Button>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Ultima modifica:</span>
            <span className="text-slate-300 font-mono">{lastModified}</span>
          </div>
          <div className="flex justify-between items-center text-sm mt-1">
            <span className="text-slate-500">Transazioni:</span>
            <span className="text-slate-300 font-mono">{data.transactions.length}</span>
          </div>
          <div className="flex justify-between items-center text-sm mt-1">
            <span className="text-slate-500">Investimenti:</span>
            <span className="text-slate-300 font-mono">{data.investments.length}</span>
          </div>
        </div>
      </div>

      <div className="bg-rose-900/20 border border-rose-800/50 rounded-xl p-5">
        <h3 className="text-rose-300 font-bold text-base mb-2">Zona Pericolosa</h3>
        <p className="text-rose-400/70 text-sm mb-4">
          Cancella tutti i dati dell'applicazione. Assicurati di aver esportato il database prima di procedere.
        </p>
        <Button onClick={handleClear} className="bg-rose-700 hover:bg-rose-800 text-white py-4 text-sm font-bold uppercase tracking-wider">
          <Trash className="w-4 h-4 mr-2" />
          Cancella Tutti i Dati
        </Button>
      </div>
    </div>
  );
}