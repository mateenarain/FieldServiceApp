import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, typography } from '../../theme';
import { Button, Card } from '../../components/UI';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) return null;

  const rows = [
    { icon: 'person-outline', label: 'Full Name', value: user.fullName },
    { icon: 'mail-outline', label: 'Email', value: user.email },
    { icon: 'call-outline', label: 'Contact Number', value: user.contactNumber },
    { icon: 'shield-checkmark-outline', label: 'Role', value: user.role === 'technician' ? 'Field Technician' : 'Admin' },
  ] as const;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.md }}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.fullName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user.fullName}</Text>
        <Text style={styles.role}>{user.role === 'technician' ? 'Field Technician' : 'Admin'}</Text>
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        {rows.map((r, idx) => (
          <View
            key={r.label}
            style={[styles.row, idx !== rows.length - 1 && styles.rowBorder]}
          >
            <Ionicons name={r.icon as any} size={18} color={colors.primary} />
            <View style={{ marginLeft: spacing.sm }}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowValue}>{r.value}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Button
        title="Log Out"
        onPress={handleLogout}
        variant="danger"
        icon="log-out-outline"
        style={{ marginTop: spacing.lg }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', paddingVertical: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 28 },
  name: { ...typography.h2, color: colors.textPrimary },
  role: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 11, color: colors.textMuted, textTransform: 'uppercase' },
  rowValue: { fontSize: 14, color: colors.textPrimary, marginTop: 2, fontWeight: '600' },
});
