export const colors = {
  primary: '#0F766E', // teal — professional, field-service feel
  primaryDark: '#0B5C56',
  primaryLight: '#CCFBF1',
  secondary: '#1E293B',
  accent: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  success: '#16A34A',
  successBg: '#DCFCE7',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  danger: '#DC2626',
  dangerBg: '#FEE2E2',
  info: '#2563EB',
  infoBg: '#DBEAFE',
  white: '#FFFFFF',
};

export const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: colors.warningBg, text: colors.warning, label: 'Pending' },
  assigned: { bg: colors.infoBg, text: colors.info, label: 'Assigned' },
  accepted: { bg: colors.primaryLight, text: colors.primaryDark, label: 'Accepted' },
  rejected: { bg: colors.dangerBg, text: colors.danger, label: 'Rejected' },
  in_progress: { bg: colors.warningBg, text: colors.warning, label: 'In Progress' },
  completed: { bg: colors.successBg, text: colors.success, label: 'Completed' },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const typography = {
  h1: { fontSize: 26, fontWeight: '700' as const },
  h2: { fontSize: 20, fontWeight: '700' as const },
  h3: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
};
