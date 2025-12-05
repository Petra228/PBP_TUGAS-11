import { db } from './web';
import { Timestamp, addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';

export type MessageDoc = {
  id: string;
  text: string;
  ts: Timestamp | Date | null;
  username: string;
  uid: string;
};

const COLLECTION = 'chat_messages';

export function subscribeMessages(cb: (msgs: MessageDoc[]) => void) {
  const q = query(collection(db, COLLECTION), orderBy('ts', 'asc'));
  return onSnapshot(q, snap => {
    const arr: MessageDoc[] = snap.docs.map(d => {
      const data = d.data() as any;
      return {
        id: d.id,
        text: data?.text || '',
        ts: data?.ts || null,
        username: data?.username || 'Anonymous',
        uid: data?.uid || '',
      };
    });
    cb(arr);
  });
}

export async function sendMessage(text: string, username: string, uid: string) {
  await addDoc(collection(db, COLLECTION), {
    text,
    username,
    uid,
    ts: serverTimestamp(),
  });
}
