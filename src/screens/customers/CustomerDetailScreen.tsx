import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { CustomersDB, RequestsDB } from '../../storage/database';
import { Customer, ServiceRequest } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import { Card, EmptyState } from '../../components/UI';
import { JobCard } from '../../components/JobCard';

export default function CustomerDetailScreen({ route, navigation }: any) {
  const { customerId } = route.params;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [history, setHistory] = useState<ServiceRequest[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const c = await CustomersDB.findById(customerId);
        setCustomer(c ?? null);
        const all = await RequestsDB.getAll();
        setHistory(all.filter((r) => r.customerId === customerId));
      })();
    }, [customerId])
  );

  if (!customer) return null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 60 }}
    >
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{customer.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{customer.name}</Text>
      </View>

      <Card style={{ marginTop: spacing.md }}>
        <TouchableOpacity
          style={styles.contactRow}
          onPress={() => Linking.openURL(`tel:${customer.contactNumber}`)}
        >
          <Ionicons name="call-outline" size={18} color={colors.primary} />
          <Text style={styles.contactText}>{customer.contactNumber}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.contactRow}
          onPress={() => Linking.openURL(`mailto:${customer.email}`)}
        >
          <Ionicons name="mail-outline" size={18} color={colors.primary} />
          <Text style={styles.contactText}>{customer.email}</Text>
        </TouchableOpacity>
        <View style={styles.contactRow}>
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          <Text style={styles.contactText}>{customer.serviceLocation}</Text>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Service Request History</Text>
      {history.length === 0 ? (
        <EmptyState icon="time-outline" title="No service history yet" />
      ) : (
        history.map((r) => (
          <JobCard
            key={r.id}
            request={r}
            onPress={() => navigation.navigate('JobDetail', { requestId: r.id })}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerCard: { alignItems: 'center', paddingVertical: spacing.md },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: { color: colors.primaryDark, fontWeight: '700', fontSize: 24 },
  name: { ...typography.h2, color: colors.textPrimary },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  contactText: { fontSize: 14, color: colors.textPrimary },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginVertical: spacing.sm },
});
