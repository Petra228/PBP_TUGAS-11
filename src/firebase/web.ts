import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDw6cvV8jLQNyjGK9D_jE8Jodi9j253gtA',
  authDomain: 'chatapp-645ca.firebaseapp.com',
  projectId: 'chatapp-645ca',
  storageBucket: 'chatapp-645ca.firebasestorage.app',
  messagingSenderId: '140505791804',
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
