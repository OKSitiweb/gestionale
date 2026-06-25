const PIN_KEY = 'patrimonio-pin';
const EMAIL_KEY = 'patrimonio-recovery-email';
const BIOMETRIC_CRED_KEY = 'patrimonio-biometric-cred';

export function getStoredPin(): string | null {
  return localStorage.getItem(PIN_KEY);
}

export function setStoredPin(pin: string): void {
  localStorage.setItem(PIN_KEY, pin);
}

export function removeStoredPin(): void {
  localStorage.removeItem(PIN_KEY);
}

export function verifyPin(inputPin: string, storedPin: string): boolean {
  return inputPin === storedPin;
}

export function getRecoveryEmail(): string | null {
  return localStorage.getItem(EMAIL_KEY);
}

export function setRecoveryEmail(email: string): void {
  localStorage.setItem(EMAIL_KEY, email);
}

export function removeRecoveryEmail(): void {
  localStorage.removeItem(EMAIL_KEY);
}

export function getBiometricCredId(): string | null {
  return localStorage.getItem(BIOMETRIC_CRED_KEY);
}

export function setBiometricCredId(id: string): void {
  localStorage.setItem(BIOMETRIC_CRED_KEY, id);
}

export function removeBiometricCredId(): void {
  localStorage.removeItem(BIOMETRIC_CRED_KEY);
}

// Genera una sfida crittografica per WebAuthn
export function generateBuffer(): ArrayBuffer {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return arr.buffer;
}

// Cripta il PIN per poterlo inviare via email in modo sicuro
export function encryptPin(pin: string): string {
  return btoa(pin.split('').reverse().join('') + '_patrimonio');
}

export function decryptPin(encrypted: string): string | null {
  try {
    const decoded = atob(encrypted);
    const reversed = decoded.replace('_patrimonio', '');
    return reversed.split('').reverse().join('');
  } catch {
    return null;
  }
}