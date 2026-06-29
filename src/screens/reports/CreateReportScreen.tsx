import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { RequestsDB, ReportsDB, generateId } from '../../storage/database';
import { ServiceRequest } from '../../types';
import { colors, spacing, typography } from '../../theme';
import { Input, Button, Card } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { notifyStatusUpdate } from '../../utils/notify';

export default function CreateReportScreen({ route, navigation }: any) {
  const { requestId } = route.params;
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [findings, setFindings] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    RequestsDB.findById(requestId).then((r) => setRequest(r ?? null));
  }, [requestId]);

  const validate = () => {
    const e: { [k: string]: string } = {};
    if (!findings.trim()) e.findings = 'Findings are required.';
    if (!actionsTaken.trim()) e.actionsTaken = 'Actions taken are required.';
    if (!completionNotes.trim()) e.completionNotes = 'Completion remarks are required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!request || !validate()) return;
    setSaving(true);

    const report = {
      id: `RPT-${Date.now().toString().slice(-6)}`,
      serviceRequestId: request.id,
      findings: findings.trim(),
      actionsTaken: actionsTaken.trim(),
      completionNotes: completionNotes.trim(),
      timestamp: new Date().toISOString(),
    };
    await ReportsDB.save(report);

    const updatedRequest: ServiceRequest = {
      ...request,
      status: 'completed',
      updatedAt: new Date().toISOString(),
    };
    await RequestsDB.save(updatedRequest);

    if (user) {
      await notifyStatusUpdate(user.id, updatedRequest);
    }

    setSaving(false);
    Alert.alert('Report Submitted', 'Service report has been saved and the job marked completed.', [
      { text: 'OK', onPress: () => navigation.navigate('JobDetail', { requestId: request.id }) },
    ]);
  };

  if (!request) return null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 60 }}
    >
      <Text style={styles.title}>Service Report</Text>
      <Text style={styles.subtitle}>
        For {request.id} · {request.customerName}
      </Text>

      <Card style={{ marginTop: spacing.md }}>
        <Input
          label="Findings"
          value={findings}
          onChangeText={setFindings}
          placeholder="Describe what you found on-site…"
          multiline
          error={errors.findings}
        />
        <Input
          label="Actions Taken"
          value={actionsTaken}
          onChangeText={setActionsTaken}
          placeholder="Describe the actions performed to resolve the issue…"
          multiline
          error={errors.actionsTaken}
        />
        <Input
          label="Completion Remarks"
          value={completionNotes}
          onChangeText={setCompletionNotes}
          placeholder="Final remarks, customer confirmation, etc…"
          multiline
          error={errors.completionNotes}
        />
      </Card>

      <Button
        title="Submit Report & Mark Completed"
        onPress={handleSubmit}
        loading={saving}
        style={{ marginTop: spacing.md }}
        icon="checkmark-done"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
});
