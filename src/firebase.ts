import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
}

// Check if a real web config has been configured (i.e. has apiKey)
const isConfigured = !!(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey.trim().length > 0);

let authInstance: any = null;
let dbInstance: any = null;

if (isConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    authInstance = getAuth(app);
    dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    console.log("Firebase initialized successfully with valid configuration.");
  } catch (error) {
    console.error("Failed to initialize active Firebase App:", error);
  }
} else {
  console.log("No custom Firebase apiKey found. Running in resilient local simulation mode.");
}

export const isFirebaseActive = () => isConfigured && authInstance !== null && dbInstance !== null;

export const db = dbInstance;
export const auth = authInstance;

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = authInstance?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid || null,
      email: currentUser?.email || null,
      emailVerified: currentUser?.emailVerified || null,
      isAnonymous: currentUser?.isAnonymous || null,
      tenantId: currentUser?.tenantId || null,
      providerInfo: currentUser?.providerData?.map((provider: any) => ({
        pointerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Clean callback registry for auth changes
export function subscribeToAuth(callback: (user: AppUser | null) => void) {
  if (isFirebaseActive()) {
    return onAuthStateChanged(authInstance, (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        callback({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Membro da Família',
          email: fbUser.email || '',
          photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
        });
      } else {
        callback(null);
      }
    });
  } else {
    // Local memory/storage fallback simulation
    const loadMock = () => {
      const stored = localStorage.getItem('ff_simulated_user');
      if (stored) {
        try {
          return JSON.parse(stored) as AppUser;
        } catch (e) {
          return null;
        }
      }
      return null;
    };
    
    // Trigger initial load
    callback(loadMock());
    
    // Simulate unsubscribe return
    return () => {};
  }
}

export async function loginWithGoogleReal(): Promise<AppUser> {
  if (isFirebaseActive()) {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(authInstance, provider);
    const fbUser = result.user;
    return {
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Membro da Família',
      email: fbUser.email || '',
      photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
    };
  } else {
    // Simulated log-in
    const simulatedUser: AppUser = {
      uid: 'sim-user-123',
      name: 'Renato Silvino',
      email: 'renato.silvino10@gmail.com',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'
    };
    localStorage.setItem('ff_simulated_user', JSON.stringify(simulatedUser));
    return simulatedUser;
  }
}

export async function logoutUserReal(): Promise<void> {
  if (isFirebaseActive()) {
    await fbSignOut(authInstance);
  } else {
    localStorage.removeItem('ff_simulated_user');
  }
}

export async function loginWithEmailAndPasswordReal(email: string, pass: string): Promise<AppUser> {
  if (isFirebaseActive()) {
    const result = await signInWithEmailAndPassword(authInstance, email, pass);
    const fbUser = result.user;
    return {
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Membro da Família',
      email: fbUser.email || '',
      photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
    };
  } else {
    // Simulated email-password login
    const simulatedUser: AppUser = {
      uid: 'sim-email-' + email.split('@')[0],
      name: email.split('@')[0],
      email: email,
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'
    };
    localStorage.setItem('ff_simulated_user', JSON.stringify(simulatedUser));
    return simulatedUser;
  }
}

export async function signUpWithEmailAndPasswordReal(email: string, pass: string): Promise<AppUser> {
  if (isFirebaseActive()) {
    const result = await createUserWithEmailAndPassword(authInstance, email, pass);
    const fbUser = result.user;
    return {
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Membro da Família',
      email: fbUser.email || '',
      photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
    };
  } else {
    // Simulated email-password registration
    const simulatedUser: AppUser = {
      uid: 'sim-email-' + email.split('@')[0],
      name: email.split('@')[0],
      email: email,
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'
    };
    localStorage.setItem('ff_simulated_user', JSON.stringify(simulatedUser));
    return simulatedUser;
  }
}
