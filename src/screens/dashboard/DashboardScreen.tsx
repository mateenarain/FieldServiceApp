import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { RequestsDB } from '../../storage/database';
import { ServiceRequest } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import { JobCard } from '../../components/JobCard';
import { SectionHeader, EmptyState } from '../../components/UI';

export default function DashboardScreen({ navigation }: any) {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const mine = await RequestsDB.forTechnician(user.id);
    setRequests(mine);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const pending = requests.filter((r) =>
    ['assigned', 'accepted', 'in_progress'].includes(r.status)
  );
  const completed = requests.filter((r) => r.status === 'completed');
  const todaysJobs = requests.filter(
    (r) => new Date(r.serviceDate).toDateString() === new Date().toDateString()
  );

  const stats = [
    { label: 'Assigned Jobs', value: requests.length, icon: 'briefcase', color: colors.primary },
    { label: 'Pending', value: pending.length, icon: 'time', color: colors.warning },
    { label: 'Completed', value: completed.length, icon: 'checkmark-circle', color: colors.success },
    { label: "Today's Visits", value: todaysJobs.length, icon: 'calendar', color: colors.info },
  ];

  const recent = [...requests]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{user?.fullName ?? 'Technician'}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.fullName?.charAt(0).toUpperCase() ?? 'T'}
          </Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: `${s.color}1A` }]}>
              <Ionicons name={s.icon as any} size={18} color={s.color} />
            </View>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <SectionHeader
          title="Daily Activity Overview"
        />
        <View style={styles.activityCard}>
          <Text style={styles.activityText}>
            You have <Text style={styles.bold}>{pending.length}</Text> active job
            {pending.length === 1 ? '' : 's'} and{' '}
            <Text style={styles.bold}>{todaysJobs.length}</Text> visit
            {todaysJobs.length === 1 ? '' : 's'} scheduled for today.
          </Text>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <SectionHeader
          title="Recent Jobs"
          actionLabel="View All"
          onAction={() => navigation.navigate('Jobs')}
        />
        {recent.length === 0 ? (
          <EmptyState
            icon="briefcase-outline"
            title="No jobs assigned yet"
            subtitle="New service requests will appear here once assigned to you."
          />
        ) : (
          recent.map((r) => (
            <JobCard
              key={r.id}
              request={r}
              onPress={() => navigation.navigate('JobDetail', { requestId: r.id })}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: { ...typography.body, color: colors.textSecondary },
  name: { ...typography.h1, color: colors.textPrimary },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 18 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  activityCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  activityText: { fontSize: 14, color: colors.primaryDark, lineHeight: 20 },
  bold: { fontWeight: '700' },
});
