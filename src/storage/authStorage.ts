import { auth, db } from '../firebase/web';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

function usernameToEmail(username: string) {
  const u = username.trim().toLowerCase();
  return `${u}@chatapp.local`;
}

export async function registerUser(username: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const email = usernameToEmail(username);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;
    await setDoc(doc(db, 'users', uid), {
      username,
      email,
      createdAt: serverTimestamp(),
    }, { merge: true });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e?.message || 'Register failed' };
  }
}

export async function loginUser(username: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const email = usernameToEmail(username);
    await signInWithEmailAndPassword(auth, email, password);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e?.message || 'Login failed' };
  }
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function getUsername(uid: string): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as any;
    return data?.username || null;
  } catch {
    return null;
  }
}
