import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../components/UI';
import { colors, spacing, typography } from '../../theme';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [email, setEmail] = useState('ahmad.tech@fieldservice.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.ok) setError(result.error ?? 'Login failed.');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoCircle}>
          <Ionicons name="construct" size={32} color={colors.white} />
        </View>
        <Text style={styles.title}>Field Service</Text>
        <Text style={styles.subtitle}>Sign in to manage your assigned jobs</Text>

        <View style={{ marginTop: spacing.lg, width: '100%' }}>
          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button title="Log In" onPress={handleLogin} loading={loading} />

          <TouchableOpacity
            style={{ marginTop: spacing.md, alignItems: 'center' }}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.link}>
              Don't have an account? <Text style={{ fontWeight: '700' }}>Register</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo Credentials</Text>
            <Text style={styles.demoText}>ahmad.tech@fieldservice.com / password123</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: spacing.lg,
    paddingTop: 80,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  error: { color: colors.danger, marginBottom: spacing.sm, fontSize: 13 },
  link: { color: colors.textSecondary, fontSize: 13 },
  demoBox: {
    marginTop: spacing.lg,
    padding: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
  },
  demoTitle: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  demoText: { fontSize: 12, color: colors.primaryDark, marginTop: 2 },
});
