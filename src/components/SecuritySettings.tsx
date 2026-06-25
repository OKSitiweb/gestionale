import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  AuthConfig,
  loadAuthConfig,
  saveAuthConfig,
  hashPassword,
  verifyPassword,
  clearSession,
  DEFAULT_AUTH,
} from '../utils/auth';
import {
  Shield,
  ShieldOff,
  Lock,
  Mail,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';

interface SecuritySettingsProps {
  onConfigChanged: () => void;
}

export default function SecuritySettings({
  onConfigChanged,
}: SecuritySettingsProps) {
  const [config, setConfig] = useState<AuthConfig>(loadAuthConfig);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState(config.recoveryEmail);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEnable = async () => {
    setError('');
    setSuccess('');

    if (!newPassword || newPassword.length < 4) {
      setError('La password deve avere almeno 4 caratteri');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Le password non coincidono');
      return;
    }
    if (!recoveryEmail || !recoveryEmail.includes('@')) {
      setError("Inserisci un'email valida per il recupero");
      return;
    }

    const hash = await hashPassword(newPassword);
    const newConfig: AuthConfig = {
      enabled: true,
      passwordHash: hash,
      recoveryEmail,
      recoveryToken: '',
      recoveryTokenExpiry: 0,
    };
    saveAuthConfig(newConfig);
    setConfig(newConfig);
    setSuccess('Protezione attivata con successo!');
    setNewPassword('');
    setConfirmPassword('');
    onConfigChanged();
  };

  const handleDisable = async () => {
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Inserisci la password attuale per disabilitare');
      return;
    }

    const valid = await verifyPassword(currentPassword, config.passwordHash);
    if (!valid) {
      setError('Password attuale non corretta');
      return;
    }

    const newConfig: AuthConfig = { ...DEFAULT_AUTH };
    saveAuthConfig(newConfig);
    setConfig(newConfig);
    clearSession();
    setSuccess('Protezione disattivata');
    setCurrentPassword('');
    onConfigChanged();
  };

  const handleChangePassword = async () => {
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Inserisci la password attuale');
      return;
    }
    const valid = await verifyPassword(currentPassword, config.passwordHash);
    if (!valid) {
      setError('Password attuale non corretta');
      return;
    }
    if (newPassword.length < 4) {
      setError('La nuova password deve avere almeno 4 caratteri');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Le password non coincidono');
      return;
    }

    const hash = await hashPassword(newPassword);
    const newConfig = { ...config, passwordHash: hash };
    saveAuthConfig(newConfig);
    setConfig(newConfig);
    setSuccess('Password aggiornata con successo!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onConfigChanged();
  };

  const handleChangeEmail = () => {
    setError('');
    setSuccess('');
    if (!recoveryEmail || !recoveryEmail.includes('@')) {
      setError("Inserisci un'email valida");
      return;
    }
    const newConfig = { ...config, recoveryEmail };
    saveAuthConfig(newConfig);
    setConfig(newConfig);
    setSuccess('Email di recupero aggiornata!');
    onConfigChanged();
  };

  return (
    <div className="space-y-6">
      {/* Status */}
      <div
        className={`rounded-xl p-5 border ${
          config.enabled
            ? 'bg-emerald-900/20 border-emerald-800'
            : 'bg-slate-800 border-slate-700'
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          {config.enabled ? (
            <Shield className="w-5 h-5 text-emerald-400" />
          ) : (
            <ShieldOff className="w-5 h-5 text-slate-500" />
          )}
          <h3 className="text-slate-200 font-bold text-base">
            Protezione con Password
          </h3>
        </div>
        <p className="text-sm text-slate-400">
          {config.enabled
            ? "La protezione è attiva. È richiesta una password per accedere all'app."
            : 'La protezione è disattivata. Chiunque possa accedere al tuo dispositivo può vedere i dati.'}
        </p>
        {config.enabled && config.recoveryEmail && (
          <p className="text-xs text-slate-500 mt-2">
            Email di recupero:{' '}
            <span className="text-slate-300">{config.recoveryEmail}</span>
          </p>
        )}
      </div>

      {error && (
        <div className="bg-rose-900/20 border border-rose-800 rounded-lg p-3">
          <p className="text-rose-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-emerald-900/20 border border-emerald-800 rounded-lg p-3">
          <p className="text-emerald-400 text-sm">{success}</p>
        </div>
      )}

      {!config.enabled ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
          <h3 className="text-slate-200 font-bold text-sm flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Attiva Protezione
          </h3>

          <div>
            <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
              Nuova Password
            </Label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Scegli una password"
              className="bg-slate-900 border-slate-700 text-slate-100"
            />
          </div>

          <div>
            <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
              Conferma Password
            </Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ripeti la password"
              className="bg-slate-900 border-slate-700 text-slate-100"
            />
          </div>

          <div>
            <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
              <Mail className="w-3 h-3 inline mr-1" />
              Email di Recupero
            </Label>
            <Input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              placeholder="email@esempio.com"
              className="bg-slate-900 border-slate-700 text-slate-100"
            />
            <p className="text-slate-600 text-xs mt-1">
              Se dimentichi la password, potrai recuperarla tramite questa email.
            </p>
          </div>

          <Button
            onClick={handleEnable}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider py-5"
          >
            <Shield className="w-4 h-4 mr-2" />
            Attiva Protezione
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
            <h3 className="text-slate-200 font-bold text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Cambia Password
            </h3>

            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Password Attuale
              </Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Password attuale"
                className="bg-slate-900 border-slate-700 text-slate-100"
              />
            </div>

            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Nuova Password
              </Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nuova password"
                className="bg-slate-900 border-slate-700 text-slate-100"
              />
            </div>

            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Conferma Nuova Password
              </Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ripeti la nuova password"
                className="bg-slate-900 border-slate-700 text-slate-100"
              />
            </div>

            <Button
              onClick={handleChangePassword}
              className="w-full bg-sky-700 hover:bg-sky-800 text-white font-bold uppercase tracking-wider py-5"
            >
              <KeyRound className="w-4 h-4 mr-2" />
              Aggiorna Password
            </Button>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
            <h3 className="text-slate-200 font-bold text-sm flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email di Recupero
            </h3>
            <Input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              placeholder="email@esempio.com"
              className="bg-slate-900 border-slate-700 text-slate-100"
            />
            <Button
              onClick={handleChangeEmail}
              variant="outline"
              className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Aggiorna Email
            </Button>
          </div>

          <div className="bg-slate-800 border border-rose-900/50 rounded-xl p-5 space-y-4">
            <h3 className="text-rose-400 font-bold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Zona Pericolosa
            </h3>
            <p className="text-slate-500 text-sm">
              Disabilitando la protezione, chiunque potrà accedere ai tuoi dati
              finanziari senza password.
            </p>
            <div>
              <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                Inserisci la password per confermare
              </Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Password attuale"
                className="bg-slate-900 border-slate-700 text-slate-100"
              />
            </div>
            <Button
              onClick={handleDisable}
              variant="outline"
              className="w-full border-rose-800 text-rose-400 hover:bg-rose-900 hover:text-rose-300 font-bold uppercase tracking-wider py-5"
            >
              <ShieldOff className="w-4 h-4 mr-2" />
              Disabilita Protezione
            </Button>
          </div>
        </>
      )}
    </div>
  );
}