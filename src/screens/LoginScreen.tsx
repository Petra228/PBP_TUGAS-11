import React, { useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { registerUser, loginUser } from '../storage/authStorage';

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const doRegister = async () => {
    if (!username.trim() || !password)
      return Alert.alert('Isi semua', 'Masukkan username dan password');
    setLoading(true);
    const result = await registerUser(username.trim(), password);
    setLoading(false);
    
    if (!result.success) {
      return Alert.alert('Gagal Daftar', result.error || 'Terjadi kesalahan');
    }
    // registration also signs in the user; navigate to Chat
    setUsername('');
    setPassword('');
    navigation.replace('Chat');
  };

  const doLogin = async () => {
    if (!username.trim() || !password)
      return Alert.alert('Isi semua', 'Masukkan username dan password');
    setLoading(true);
    const result = await loginUser(username.trim(), password);
    setLoading(false);
    
    if (!result.success) {
      return Alert.alert('Gagal Login', result.error || 'Username/password salah');
    }
    // navigate to Chat screen after successful login
    navigation.replace('Chat');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Selamat datang</Text>
        <Text style={styles.subtitle}>Masuk atau daftar untuk melanjutkan</Text>

        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholderTextColor="#888"
          editable={!loading}
        />

        <TextInput
          style={[styles.input, { color: '#000' }]}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#888"
          selectionColor="#000"
          editable={!loading}
        />

        {loading ? (
          <ActivityIndicator size="large" color="#2b6ef6" style={{ marginTop: 16 }} />
        ) : (
          <View style={styles.buttonRow}>
            <View style={styles.btnWrapper}>
              <Button title="Login" onPress={doLogin} color="#2b6ef6" />
            </View>
            <View style={styles.btnWrapper}>
              <Button title="Register" onPress={doRegister} color="#20c997" />
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fb',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e6e9ef',
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#fbfcfe',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  btnWrapper: { flex: 1, marginHorizontal: 6 },
});
