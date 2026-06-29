import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServiceRequest } from '../types';
import { colors, radius, spacing } from '../theme';
import { StatusBadge } from './UI';
import { formatDate } from '../utils/date';

interface JobCardProps {
  request: ServiceRequest;
  onPress: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ request, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.headerRow}>
        <Text style={styles.requestId}>{request.id}</Text>
        <StatusBadge status={request.status} />
      </View>
      <Text style={styles.customerName}>{request.customerName}</Text>
      <Text style={styles.serviceType}>{request.serviceType}</Text>
      <Text style={styles.issue} numberOfLines={2}>
        {request.issueDescription}
      </Text>
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={styles.footerText} numberOfLines={1}>
            {request.serviceLocation}
          </Text>
        </View>
        <View style={styles.footerItem}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={styles.footerText}>{formatDate(request.serviceDate)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  requestId: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  customerName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  serviceType: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
  issue: { fontSize: 13, color: colors.textSecondary, marginTop: 6, lineHeight: 18 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  footerText: { fontSize: 12, color: colors.textMuted },
});
