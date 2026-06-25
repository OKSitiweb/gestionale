import { useState, useRef, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  getStoredPin, setStoredPin, verifyPin, 
  getRecoveryEmail, setRecoveryEmail,
  getBiometricCredId, setBiometricCredId,
  generateBuffer, encryptPin, decryptPin
} from '../utils/auth';
import { Home, Shield, Fingerprint, Mail } from 'lucide-react';

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const [pin, setPin] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [stage, setStage] = useState<'unlock' | 'create' | 'confirm'>('unlock');
  const [showEmailSetup, setShowEmailSetup] = useState(false);
  const [recoveryEmail, setRecoveryEmailInput] = useState(getRecoveryEmail() || '');
  const [showPinRecovery, setShowPinRecovery] = useState(false);
  const [recoveredPin, setRecoveredPin] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = getStoredPin();
    if (!stored) {
      setIsCreating(true);
      setStage('create');
    } else {
      setStage('unlock');
      // Se ha credenziali biometriche salvate, tenta l'accesso automatico
      if (getBiometricCredId()) {
        authenticateBiometric();
      }
    }
    if (inputRef.current) inputRef.current.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isCreating) {
      if (pin.length < 4) {
        setError('Il PIN deve avere almeno 4 cifre');
        return;
      }
      if (stage === 'create') {
        setConfirmPin(pin);
        setPin('');
        setStage('confirm');
        return;
      }
      if (stage === 'confirm') {
        if (pin !== confirmPin) {
          setError('I PIN non corrispondono. Riprova.');
          setPin('');
          setConfirmPin('');
          setStage('create');
          return;
        }
        setStoredPin(pin);
        onUnlock();
      }
    } else {
      const stored = getStoredPin();
      if (stored && verifyPin(pin, stored)) {
        onUnlock();
      } else {
        setError('PIN errato');
        setPin('');
      }
    }
  };

  const handlePinChange = (value: string) => {
    if (/^\d*$/.test(value) && value.length <= 8) {
      setPin(value);
      setError('');
    }
  };

  // BIOMETRIC AUTHENTICATION
  const authenticateBiometric = async () => {
    if (!window.PublicKeyCredential) {
      setError('Biometria non supportata su questo browser');
      return;
    }

    try {
      const credId = getBiometricCredId();
      if (!credId) {
        registerBiometric();
        return;
      }

      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: generateBuffer(),
          allowCredentials: [{
            id: Uint8Array.from(atob(credId), c => c.charCodeAt(0)),
            type: 'public-key',
            transports: ['internal']
          }],
          userVerification: 'required',
          timeout: 60000,
        }
      });

      if (assertion) {
        onUnlock();
      }
    } catch (err) {
      console.error('Biometric auth failed:', err);
      setError('Autenticazione biometrica fallita o annullata');
    }
  };

  const registerBiometric = async () => {
    if (!window.PublicKeyCredential) {
      setError('Biometria non supportata su questo browser');
      return;
    }

    try {
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: generateBuffer(),
          rp: {
            name: 'Patrimonio Famigliare',
            id: window.location.hostname
          },
          user: {
            id: new Uint8Array(16),
            name: 'user@patrimonio.app',
            displayName: 'Proprietario'
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 }
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'required'
          },
          timeout: 60000,
          attestation: 'none'
        }
      });

      if (credential) {
        const credId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
        setBiometricCredId(credId);
        alert('Biometria registrata con successo!');
      }
    } catch (err) {
      console.error('Biometric registration failed:', err);
      setError('Registrazione biometrica fallita o annullata');
    }
  };

  // EMAIL RECOVERY
  const handleSetupEmail = () => {
    if (!recoveryEmail || !recoveryEmail.includes('@')) {
      setError('Inserisci un indirizzo email valido');
      return;
    }
    setRecoveryEmail(recoveryEmail);
    setShowEmailSetup(false);
    alert('Email di sicurezza salvata con successo!');
  };

  const handleRecoverPin = () => {
    const email = getRecoveryEmail();
    const storedPin = getStoredPin();
    
    if (!email) {
      setError('Nessuna email di sicurezza configurata');
      return;
    }

    const encryptedPin = encryptPin(storedPin!);
    const subject = encodeURIComponent('Recupero PIN - Patrimonio Famigliare');
    const body = encodeURIComponent(
      `Ciao,\n\nHai richiesto il recupero del tuo PIN per l'app Patrimonio Famigliare.\n\nIl tuo codice di recupero è: ${encryptedPin}\n\nPer scoprire il PIN, inserisci questo codice nella sezione "Usa codice di recupero" dell'app.\n\nSe non hai richiesto tu questo reset, ignora questa email.`
    );

    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setShowPinRecovery(true);
  };

  const handleDecryptRecoveryCode = () => {
    const decrypted = decryptPin(recoveredPin);
    if (decrypted) {
      alert(`Il tuo PIN è: ${decrypted}\n\nOra puoi usarlo per sbloccare l'app.`);
      setShowPinRecovery(false);
      setRecoveredPin('');
    } else {
      setError('Codice di recupero non valido');
    }
  };

  const currentStage = isCreating ? stage : 'unlock';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-500/20">
            {currentStage === 'unlock' ? (
              <Shield className="w-9 h-9 text-slate-900" />
            ) : (
              <Home className="w-9 h-9 text-slate-900" />
            )}
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">PATRIMONIO</h1>
          <p className="text-slate-500 text-sm mt-1 uppercase tracking-wider font-bold">
            {currentStage === 'unlock' ? 'Inserisci il PIN' : currentStage === 'create' ? 'Crea il tuo PIN' : 'Conferma il PIN'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* PIN Dots Indicator */}
          <div className="flex justify-center gap-3 mb-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-all ${
                  pin.length >= i ? 'bg-amber-500 scale-110' : 'bg-slate-800 border border-slate-700'
                }`}
              />
            ))}
          </div>

          <input
            ref={inputRef}
            type="tel"
            inputMode="numeric"
            value={pin}
            onChange={(e) => handlePinChange(e.target.value)}
            className="opacity-0 absolute w-0 h-0"
            autoFocus
          />

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePinChange(pin + num)}
                className="bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-white text-xl font-bold py-4 rounded-xl transition-colors border border-slate-800"
              >
                {num}
              </button>
            ))}
            <div />
            <button
              type="button"
              onClick={() => handlePinChange(pin + '0')}
              className="bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-white text-xl font-bold py-4 rounded-xl transition-colors border border-slate-800"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handlePinChange(pin.slice(0, -1))}
              className="bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-rose-400 text-sm font-bold py-4 rounded-xl transition-colors border border-slate-800"
            >
              ←
            </button>
          </div>

          {error && (
            <p className="text-rose-400 text-center text-sm font-bold animate-pulse">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full py-6 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black uppercase tracking-wider text-sm mt-4"
          >
            {currentStage === 'unlock' ? 'Sblocca' : currentStage === 'create' ? 'Imposta PIN' : 'Conferma PIN'}
          </Button>
        </form>

        {/* Biometric & Recovery Section */}
        {currentStage === 'unlock' && (
          <div className="mt-6 space-y-3">
            {window.PublicKeyCredential && (
              <Button
                onClick={authenticateBiometric}
                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
              >
                <Fingerprint className="w-5 h-5" />
                Sblocca con Biometria
              </Button>
            )}

            {!showPinRecovery ? (
              <Button
                onClick={handleRecoverPin}
                className="w-full py-4 bg-transparent hover:bg-slate-900 text-slate-400 border border-slate-800 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Hai dimenticato il PIN?
              </Button>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <p className="text-slate-400 text-xs">Controlla la tua email, copia il codice di recupero e incollalo qui sotto:</p>
                <Input
                  type="text"
                  value={recoveredPin}
                  onChange={(e) => setRecoveredPin(e.target.value)}
                  placeholder="Incolla il codice di recupero..."
                  className="bg-slate-800 border-slate-700 text-white text-xs"
                />
                <Button
                  onClick={handleDecryptRecoveryCode}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                >
                  Rivela il PIN
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Email Setup for new users */}
        {currentStage !== 'unlock' && (
          <div className="mt-6">
            {!showEmailSetup ? (
              <Button
                onClick={() => setShowEmailSetup(true)}
                className="w-full py-4 bg-transparent hover:bg-slate-900 text-slate-500 border border-slate-800 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Configura Email di Sicurezza (Opzionale)
              </Button>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <Label className="text-slate-300 text-xs uppercase tracking-wider font-bold">Email di Sicurezza</Label>
                <Input
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmailInput(e.target.value)}
                  placeholder="La tua email di sicurezza..."
                  className="bg-slate-800 border-slate-700 text-white text-sm"
                />
                <Button
                  onClick={handleSetupEmail}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                >
                  Salva Email
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}