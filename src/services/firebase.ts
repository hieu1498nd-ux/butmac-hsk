import type { ActivityEvent, AuthProviderKind, LeaderboardEntry, VisitEvent } from '../types';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

export function getFirebaseConfig(): FirebaseEnvConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '';
  if (!apiKey || !authDomain || !projectId) return null;
  return { apiKey, authDomain, projectId, appId };
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

async function getFirebaseClients() {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;
  const [{ initializeApp, getApps }, { getAuth }, { getFirestore }] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
  ]);
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  return {
    auth: getAuth(app),
    db: getFirestore(app),
  };
}

export interface FirebaseSignedInUser {
  uid: string;
  email: string;
  displayName: string;
  provider: AuthProviderKind;
}

/** Real OAuth popup sign-in for Google or Apple via Firebase Authentication. */
export async function signInWithOAuthPopup(
  provider: 'google' | 'apple'
): Promise<FirebaseSignedInUser> {
  const clients = await getFirebaseClients();
  if (!clients) {
    throw new Error(
      `Đăng nhập bằng ${provider === 'google' ? 'Google' : 'Apple'} cần cấu hình Firebase OAuth (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID). Xem hướng dẫn cấu hình ngay bên dưới hoặc dùng tài khoản cục bộ.`
    );
  }

  const { GoogleAuthProvider, OAuthProvider, signInWithPopup } = await import('firebase/auth');
  const authProvider =
    provider === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com');

  if (provider === 'apple' && authProvider instanceof OAuthProvider) {
    authProvider.addScope('email');
    authProvider.addScope('name');
  }

  const cred = await signInWithPopup(clients.auth, authProvider);
  const u = cred.user;
  return {
    uid: u.uid,
    email: u.email ?? `${u.uid}@${provider}.oauth`,
    displayName: u.displayName || (u.email ? u.email.split('@')[0] : 'Học viên HSK'),
    provider,
  };
}

export async function signOutFirebase(): Promise<void> {
  const clients = await getFirebaseClients();
  if (!clients) return;
  const { signOut } = await import('firebase/auth');
  await signOut(clients.auth);
}

/** Best-effort Firestore sync when Firebase is configured; fails silently without blocking offline study. */
export async function pushVisitToCloud(visit: VisitEvent): Promise<void> {
  try {
    const clients = await getFirebaseClients();
    if (!clients) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(clients.db, 'visits', visit.id), visit);
  } catch {
    // Offline or Firestore rules not yet enabled.
  }
}

export async function pushActivityToCloud(event: ActivityEvent): Promise<void> {
  try {
    const clients = await getFirebaseClients();
    if (!clients) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(clients.db, 'activities', event.id), event);
  } catch {
    // Offline or Firestore rules not yet enabled.
  }
}

export async function pushLeaderboardToCloud(entry: LeaderboardEntry): Promise<void> {
  try {
    const clients = await getFirebaseClients();
    if (!clients) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(clients.db, 'leaderboard', entry.uid), entry, { merge: true });
  } catch {
    // Offline or Firestore rules not yet enabled.
  }
}
