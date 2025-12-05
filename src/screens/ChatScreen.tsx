import React, { useEffect, useState, useRef } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { subscribeMessages, sendMessage } from '../firebase/firestore';
import { logoutUser, getUsername } from '../storage/authStorage';
import { useAuth } from '../context/AuthContext';

type Msg = { id: string; text: string; ts?: any; username?: string };

export default function ChatScreen({
  navigation,
}: {
  navigation?: any;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [username, setUsername] = useState<string | null>(null);
  const { user, loading } = useAuth();
  const listRef = useRef<FlatList<any> | null>(null);

  // Load username from Firestore
  useEffect(() => {
    if (!user) return;
    
    (async () => {
      const uname = await getUsername(user.uid);
      setUsername(uname);
    })();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    
    let mounted = true;

    const unsub = subscribeMessages(msgs => {
      const arr = msgs.map(m => ({
        id: m.id,
        text: m.text,
        ts: m.ts?.toDate ? m.ts.toDate() : m.ts,
        username: m.username,
      }));
      if (mounted) {
        setMessages(arr);
        // scroll to bottom shortly after render
        setTimeout(() => {
          try {
            listRef.current &&
              listRef.current.scrollToEnd &&
              listRef.current.scrollToEnd({ animated: true });
          } catch {}
        }, 100);
      }
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [user]);

  const send = async () => {
    if (!user || !username) {
      Alert.alert('Error', 'User tidak terdeteksi');
      return;
    }
    
    const t = text.trim();
    if (!t) return;
    setText('');
    try {
      await sendMessage(t, username, user.uid);
    } catch {
      console.warn('send failed');
      setText(t);
      Alert.alert('Kirim gagal', 'Pesan gagal dikirim. Silakan coba lagi.');
    }
  };

  const doLogout = async () => {
    try {
      await logoutUser();
      Alert.alert('Logout', 'Anda telah logout');
      if (navigation && navigation.replace) navigation.replace('Login');
    } catch {
      Alert.alert('Error', 'Gagal logout');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2b6ef6" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Chat Room</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userEmail}>{username}</Text>
          <TouchableOpacity onPress={doLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        ref={listRef as any}
        data={messages}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingVertical: 12, paddingHorizontal: 10 }}
        renderItem={({ item }) => (
          <View
            style={[
              styles.msgRow,
              item.username === username ? styles.rowMe : styles.rowThem,
            ]}
          >
            <View style={styles.bubble}>
              <Text style={styles.msgName}>{item.username || 'Anonymous'}</Text>
              <Text style={styles.msgText}>{item.text}</Text>
              <Text style={styles.ts}>
                {item.ts ? new Date(item.ts).toLocaleTimeString() : ''}
              </Text>
            </View>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Tulis pesan..."
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholderTextColor="#888"
        />
        <TouchableOpacity
          style={styles.sendBtn}
          onPress={send}
        >
          <Text style={styles.sendText}>Kirim</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fb' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingTop: 18,
  },
  title: { fontSize: 20, fontWeight: '700' },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userEmail: {
    fontSize: 12,
    color: '#6b7280',
    maxWidth: 120,
  },
  logoutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  logoutText: { color: '#e11d48', fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#eef2f6',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#f1f5f9',
    marginRight: 10,
  },
  sendBtn: {
    backgroundColor: '#2b6ef6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendText: { color: '#fff', fontWeight: '700' },
  msgRow: { marginVertical: 6, flexDirection: 'row' },
  rowMe: { justifyContent: 'flex-end' },
  rowThem: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
  },
  msgName: { fontWeight: '700', marginBottom: 4 },
  msgText: { fontSize: 15, color: '#0f172a' },
  ts: { fontSize: 11, color: '#6b7280', marginTop: 6, alignSelf: 'flex-end' },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eef2f6',
  },
  previewImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  previewMeta: { flex: 1, marginLeft: 10, justifyContent: 'center' },
  previewName: { fontSize: 13, color: '#0f172a' },
  progressText: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  removeText: { color: '#fff', fontSize: 18, lineHeight: 18 },
  imageBtn: { paddingHorizontal: 10, paddingVertical: 6, marginRight: 8 },
  imageBtnText: { fontSize: 20 },
});
