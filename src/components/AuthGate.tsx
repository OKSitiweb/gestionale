import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  AuthConfig,
  loadAuthConfig,
  verifyPassword,
  isTokenValid,
  setSession,
  generateRecoveryToken,
  generateRecoveryLink,
  hashPassword,
  saveAuthConfig,
} from '../utils/auth';
import { Shield, Lock, Mail, KeyRound, ArrowLeft, Send } from 'lucide-react';

interface AuthGateProps {
  onUnlocked: () => void;
}

type ViewMode = 'login' | 'recovery_send' | 'recovery_reset';

export default function AuthGate({ onUnlocked }: AuthGateProps) {
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('login');
  const [recoverySent, setRecoverySent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [recoveryTokenFromUrl, setRecoveryTokenFromUrl] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const cfg = loadAuthConfig();

    const params = new URLSearchParams(window.location.search);
    const token = params.get('recovery');
    if (token) {
      setRecoveryTokenFromUrl(token);
      if (isTokenValid(cfg, token)) {
        setViewMode('recovery_reset');
      } else {
        setError('Link di recupero scaduto o non valido.');
        setViewMode('recovery_send');
      }
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    setConfig(cfg);
  }, []);

  if (!config) return null;

  if (!config.enabled) {
    onUnlocked();
    return null;
  }

  const handleLogin = async () => {
    setError('');
    if (!password) {
      setError('Inserisci la password');
      return;
    }
    setIsVerifying(true);
    const valid = await verifyPassword(password, config.passwordHash);
    setIsVerifying(false);
    if (valid) {
      setSession(password);
      onUnlocked();
    } else {
      setError('Password non corretta');
    }
  };

  const handleSendRecovery = () => {
    const token = generateRecoveryToken();
    const expiry = Date.now() + 30 * 60 * 1000;
    const newConfig = {
      ...config,
      recoveryToken: token,
      recoveryTokenExpiry: expiry,
    };
    saveAuthConfig(newConfig);
    setConfig(newConfig);

    const link = generateRecoveryLink(token);
    const subject = encodeURIComponent(
      'Recupero Password - Patrimonio Famigliare'
    );
    const body = encodeURIComponent(
      `Clicca sul seguente link per reimpostare la tua password:\n\n${link}\n\nIl link scadrà tra 30 minuti.`
    );
    window.open(
      `mailto:${config.recoveryEmail}?subject=${subject}&body=${body}`
    );
    setRecoverySent(true);
  };

  const handleResetPassword = async () => {
    if (!recoveryTokenFromUrl || !isTokenValid(config, recoveryTokenFromUrl)) {
      setError('Link di recupero non valido o scaduto');
      return;
    }
    if (newPassword.length < 4) {
      setError('La password deve avere almeno 4 caratteri');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Le password non coincidono');
      return;
    }
    const newHash = await hashPassword(newPassword);
    const newConfig: AuthConfig = {
      ...config,
      passwordHash: newHash,
      recoveryToken: '',
      recoveryTokenExpiry: 0,
    };
    saveAuthConfig(newConfig);
    setConfig(newConfig);
    setSession(newPassword);
    onUnlocked();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-slate-900" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            Patrimonio Famigliare
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Inserisci la password per accedere
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          {viewMode === 'login' && (
            <div className="space-y-4">
              <div>
                <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    placeholder="Inserisci password"
                    className="pl-10 bg-slate-800 border-slate-700 text-slate-100"
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <p className="text-rose-400 text-sm text-center">{error}</p>
              )}

              <Button
                onClick={handleLogin}
                disabled={isVerifying}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-wider py-5"
              >
                {isVerifying ? (
                  <span className="animate-pulse">Verifica...</span>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 mr-2" />
                    Accedi
                  </>
                )}
              </Button>

              {config.recoveryEmail && (
                <div className="text-center">
                  <button
                    onClick={() => {
                      setViewMode('recovery_send');
                      setError('');
                      setRecoverySent(false);
                    }}
                    className="text-slate-500 hover:text-slate-300 text-xs underline"
                  >
                    Password dimenticata?
                  </button>
                </div>
              )}
            </div>
          )}

          {viewMode === 'recovery_send' && (
            <div className="space-y-4">
              <button
                onClick={() => {
                  setViewMode('login');
                  setRecoverySent(false);
                }}
                className="text-slate-500 hover:text-slate-300 text-xs flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Torna al login
              </button>

              <h3 className="text-slate-200 font-bold text-base">
                Recupera Password
              </h3>
              <p className="text-slate-500 text-sm">
                Verrà aperto il tuo client di posta per inviare un link di
                recupero a:{' '}
                <span className="text-slate-300 font-semibold">
                  {config.recoveryEmail}
                </span>
              </p>

              {recoverySent && (
                <div className="bg-emerald-900/30 border border-emerald-800 rounded-lg p-3">
                  <p className="text-emerald-400 text-sm">
                    Link di recupero generato! Controlla la tua email e clicca
                    sul link per reimpostare la password.
                  </p>
                </div>
              )}

              {error && (
                <p className="text-rose-400 text-sm text-center">{error}</p>
              )}

              <Button
                onClick={handleSendRecovery}
                className="w-full bg-sky-700 hover:bg-sky-800 text-white font-bold uppercase tracking-wider py-5"
              >
                <Send className="w-4 h-4 mr-2" />
                Invia Link di Recupero
              </Button>
            </div>
          )}

          {viewMode === 'recovery_reset' && (
            <div className="space-y-4">
              <h3 className="text-slate-200 font-bold text-base">
                Reimposta Password
              </h3>
              <p className="text-slate-500 text-sm">
                Inserisci la nuova password per il tuo account.
              </p>

              <div>
                <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                  Nuova Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Nuova password"
                    className="pl-10 bg-slate-800 border-slate-700 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <Label className="text-slate-400 text-xs uppercase tracking-wider mb-2 block">
                  Conferma Nuova Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => {
                      setConfirmNewPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Ripeti la nuova password"
                    className="pl-10 bg-slate-800 border-slate-700 text-slate-100"
                  />
                </div>
              </div>

              {error && (
                <p className="text-rose-400 text-sm text-center">{error}</p>
              )}

              <Button
                onClick={handleResetPassword}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-wider py-5"
              >
                <KeyRound className="w-4 h-4 mr-2" />
                Reimposta Password
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}