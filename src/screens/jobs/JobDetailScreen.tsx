import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { RequestsDB, generateId } from '../../storage/database';
import { ServiceRequest, ServiceRequestStatus } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import { Button, Card, StatusBadge, Input } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { formatDate, timeAgo } from '../../utils/date';
import { notifyStatusUpdate } from '../../utils/notify';

export default function JobDetailScreen({ route, navigation }: any) {
  const { requestId } = route.params;
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const load = useCallback(async () => {
    const r = await RequestsDB.findById(requestId);
    setRequest(r ?? null);
  }, [requestId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (!request) {
    return (
      <View style={styles.center}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const updateStatus = async (status: ServiceRequestStatus) => {
    const updated: ServiceRequest = {
      ...request,
      status,
      updatedAt: new Date().toISOString(),
    };
    await RequestsDB.save(updated);
    if (user) {
      await notifyStatusUpdate(user.id, updated);
    }
    setRequest(updated);
  };

  const handleAccept = () => updateStatus('accepted');
  const handleReject = () =>
    Alert.alert('Reject Job', 'Are you sure you want to reject this job?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => updateStatus('rejected') },
    ]);
  const handleStart = () => updateStatus('in_progress');
  const handleComplete = () =>
    navigation.navigate('CreateReport', { requestId: request.id });

  const handleAddNote = async () => {
    if (!noteText.trim() || !user) return;
    setSavingNote(true);
    const updated: ServiceRequest = {
      ...request,
      notes: [
        ...request.notes,
        {
          id: generateId(),
          text: noteText.trim(),
          authorId: user.id,
          authorName: user.fullName,
          createdAt: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    await RequestsDB.save(updated);
    setRequest(updated);
    setNoteText('');
    setSavingNote(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 60 }}
    >
      <View style={styles.headerRow}>
        <Text style={styles.requestId}>{request.id}</Text>
        <StatusBadge status={request.status} />
      </View>

      <Card style={{ marginTop: spacing.sm }}>
        <Text style={styles.label}>Customer</Text>
        <Text style={styles.value}>{request.customerName}</Text>

        <Text style={[styles.label, { marginTop: spacing.sm }]}>Service Type</Text>
        <Text style={styles.value}>{request.serviceType}</Text>

        <Text style={[styles.label, { marginTop: spacing.sm }]}>Issue Description</Text>
        <Text style={styles.value}>{request.issueDescription}</Text>

        <View style={styles.row}>
          <Ionicons name="location-outline" size={16} color={colors.textMuted} />
          <Text style={styles.rowText}>{request.serviceLocation}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
          <Text style={styles.rowText}>{formatDate(request.serviceDate)}</Text>
        </View>
      </Card>

      <View style={{ marginTop: spacing.md }}>
        {request.status === 'assigned' && (
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title="Accept Job" onPress={handleAccept} style={{ flex: 1 }} icon="checkmark" />
            <Button
              title="Reject"
              onPress={handleReject}
              variant="outline"
              style={{ flex: 1 }}
              icon="close"
            />
          </View>
        )}
        {request.status === 'accepted' && (
          <Button title="Start Job" onPress={handleStart} icon="play" />
        )}
        {request.status === 'in_progress' && (
          <Button title="Mark as Completed" onPress={handleComplete} icon="checkmark-done" />
        )}
        {request.status === 'completed' && (
          <View style={styles.completedBanner}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={styles.completedText}>This job has been completed.</Text>
          </View>
        )}
        {request.status === 'rejected' && (
          <View style={styles.rejectedBanner}>
            <Ionicons name="close-circle" size={18} color={colors.danger} />
            <Text style={styles.rejectedText}>This job was rejected.</Text>
          </View>
        )}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Text style={styles.sectionTitle}>Service Notes</Text>
        {request.notes.length === 0 ? (
          <Text style={styles.noNotes}>No notes added yet.</Text>
        ) : (
          request.notes.map((n) => (
            <View key={n.id} style={styles.noteItem}>
              <Text style={styles.noteText}>{n.text}</Text>
              <Text style={styles.noteMeta}>
                {n.authorName} · {timeAgo(n.createdAt)}
              </Text>
            </View>
          ))
        )}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.sm, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Input
              value={noteText}
              onChangeText={setNoteText}
              placeholder="Add a service note…"
            />
          </View>
          <TouchableOpacity
            style={styles.sendNoteBtn}
            onPress={handleAddNote}
            disabled={savingNote || !noteText.trim()}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  requestId: { ...typography.h2, color: colors.textPrimary },
  label: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  value: { fontSize: 15, color: colors.textPrimary, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  rowText: { fontSize: 13, color: colors.textSecondary },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm },
  noNotes: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  noteItem: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteText: { fontSize: 14, color: colors.textPrimary },
  noteMeta: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  sendNoteBtn: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.successBg,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  completedText: { color: colors.success, fontWeight: '600', fontSize: 13 },
  rejectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerBg,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  rejectedText: { color: colors.danger, fontWeight: '600', fontSize: 13 },
});
