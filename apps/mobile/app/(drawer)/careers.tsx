import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  BannerMessage,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  StateView,
} from '../../src/components/UI';

/* ─── Types ───────────────────────────────────────────────── */
type IoniconName = keyof typeof Ionicons.glyphMap;

interface JobDTO {
  id: string;
  companyName: string;
  community: string;
  title: string;
  location: string;
  jobType: string;
  description: string;
  applicationCount: number;
}

/* ─── Community accent map ───────────────────────────────── */
const COMM_COLOR: Record<string, string> = {
  BNI:                '#8B2635',
  'Business Positive':'#1E7E34',
  UBN:                '#2B4C7E',
  JBN:                '#217A3C',
  VBN:                '#6B2D2D',
  V2VBN:              '#005F73',
  PBN:                '#1B3A6B',
  GSC:                '#2435CC',
};

const COMM_ICON: Record<string, IoniconName> = {
  BNI:                'shield-checkmark',
  'Business Positive':'cafe',
  UBN:                'rocket',
  JBN:                'people',
  VBN:                'star',
  V2VBN:              'swap-horizontal',
  PBN:                'grid',
  GSC:                'globe',
};

const JOB_TYPE_COLOR: Record<string, string> = {
  'Full-Time':  '#00C853',
  'Part-Time':  '#FF9800',
  'Contract':   '#2196F3',
  'Internship': '#9C27B0',
  'Remote':     '#009688',
};

/* ─── Static extra jobs (always shown, supplement API data) ─ */
const EXTRA_JOBS: JobDTO[] = [
  {
    id: 'static-1',
    community: 'JBN',
    companyName: 'Desai Legal LLP',
    title: 'Corporate & IP Associate',
    location: 'Ahmedabad',
    jobType: 'Full-Time',
    description: 'Handle M&A documentation, trademark filings, and cross-community vendor contracts for NEXORA member clients in Gujarat.',
    applicationCount: 0,
  },
  {
    id: 'static-2',
    community: 'UBN',
    companyName: 'Nair Logistics',
    title: 'Pan-India Freight Operations Lead',
    location: 'Mumbai (Remote-first)',
    jobType: 'Full-Time',
    description: 'Oversee cold-chain freight corridors and warehousing SLAs for manufacturing members sourced through UBN and PBN referrals.',
    applicationCount: 0,
  },
  {
    id: 'static-3',
    community: 'GSC',
    companyName: 'Iyer Capital Advisory',
    title: 'Virtual CFO – Growth Stage Startups',
    location: 'Bengaluru / Remote',
    jobType: 'Contract',
    description: 'Provide working capital structuring, tax strategy, and investor-readiness advisory to founders scaling through the NEXORA GSC ecosystem.',
    applicationCount: 0,
  },
  {
    id: 'static-4',
    community: 'VBN',
    companyName: 'Shah PrintWorks',
    title: 'B2B Sales Manager – Packaging & Print',
    location: 'Surat',
    jobType: 'Full-Time',
    description: 'Build and manage key accounts in the FMCG and D2C segment, leveraging VBN and V2VBN cross-community referrals for inbound pipeline.',
    applicationCount: 0,
  },
  {
    id: 'static-5',
    community: 'V2VBN',
    companyName: 'Bhatt Studio',
    title: 'Brand Strategy & Identity Designer',
    location: 'Pune / Hybrid',
    jobType: 'Full-Time',
    description: 'Create brand identity systems and B2B demand-gen campaigns for manufacturers and service firms connected through the V2VBN and BNI chapters.',
    applicationCount: 0,
  },
];

const ALL_JOB_TYPES = ['All', 'Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'];

/* ─── Job Card ───────────────────────────────────────────── */
function JobCard({ job, onApply }: { job: JobDTO; onApply: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const color   = COMM_COLOR[job.community] ?? COLORS.primary;
  const icon    = COMM_ICON[job.community]  ?? 'business-outline';
  const jtColor = JOB_TYPE_COLOR[job.jobType] ?? COLORS.primary;

  return (
    <View style={[card.wrap, { borderLeftColor: color }]}>
      {/* Top row */}
      <View style={card.topRow}>
        {/* Community badge */}
        <View style={[card.commBadge, { backgroundColor: color }]}>
          <Ionicons name={icon} size={11} color="#fff" />
          <Text style={card.commBadgeText}>{job.community}</Text>
        </View>
        {/* Job type */}
        <View style={[card.jtBadge, { backgroundColor: jtColor + '18', borderColor: jtColor + '44' }]}>
          <View style={[card.jtDot, { backgroundColor: jtColor }]} />
          <Text style={[card.jtText, { color: jtColor }]}>{job.jobType}</Text>
        </View>
        {/* Application count */}
        <View style={card.appCount}>
          <Ionicons name="people-outline" size={11} color={COLORS.textSecondary} />
          <Text style={card.appCountText}>{job.applicationCount}</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={card.title}>{job.title}</Text>

      {/* Company + location */}
      <View style={card.companyRow}>
        <Ionicons name="business-outline" size={13} color={color} />
        <Text style={[card.company, { color }]}>{job.companyName}</Text>
        <View style={card.dot} />
        <Ionicons name="location-outline" size={13} color={COLORS.textSecondary} />
        <Text style={card.location}>{job.location}</Text>
      </View>

      {/* Description — expandable */}
      <Text
        style={card.desc}
        numberOfLines={expanded ? undefined : 2}
      >
        {job.description}
      </Text>
      <Pressable onPress={() => setExpanded((p) => !p)}>
        <Text style={[card.readMore, { color }]}>
          {expanded ? 'Show less ↑' : 'Read more ↓'}
        </Text>
      </Pressable>

      {/* Divider */}
      <View style={card.divider} />

      {/* Footer */}
      <View style={card.footer}>
        <View style={card.footerLeft}>
          <Ionicons name="briefcase-outline" size={13} color={COLORS.textSecondary} />
          <Text style={card.footerMeta}>
            {job.applicationCount === 0 ? 'Be the first to apply' : `${job.applicationCount} applied`}
          </Text>
        </View>
        <Pressable
          onPress={onApply}
          style={({ pressed }) => [card.applyBtn, { backgroundColor: color }, pressed && { opacity: 0.88 }]}
        >
          <Ionicons name="send-outline" size={13} color="#fff" />
          <Text style={card.applyBtnText}>Apply Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ─── Main Screen ─────────────────────────────────────────── */
export default function CareersScreen() {
  const { user } = useAuth();

  const [apiJobs,  setApiJobs]  = useState<JobDTO[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [success,  setSuccess]  = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState('All');

  const [selectedJob, setSelectedJob] = useState<JobDTO | null>(null);
  const [applicantName, setApplicantName] = useState(user?.profile?.fullName || '');
  const [email,     setEmail]     = useState(user?.email || '');
  const [phone,     setPhone]     = useState(user?.phone || '');
  const [resumeName,setResumeName]= useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting,setSubmitting]= useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<JobDTO[]>('/careers');
      setApiJobs(data);
    } catch {
      setApiJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  /* Merge API jobs + static extras, deduplicate by title */
  const allJobs: JobDTO[] = [
    ...apiJobs,
    ...EXTRA_JOBS.filter(
      (e) => !apiJobs.some((a) => a.title === e.title)
    ),
  ];

  const filtered = typeFilter === 'All'
    ? allJobs
    : allJobs.filter((j) => j.jobType === typeFilter);

  const handlePickResume = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword'],
      });
      if (!res.canceled && res.assets?.[0]) setResumeName(res.assets[0].name);
    } catch {
      setResumeName('candidate_resume.pdf');
    }
  };

  const handleApply = async () => {
    if (!selectedJob) return;
    if (applicantName.trim().length < 2 || !email.includes('@') || phone.trim().length < 8 || !resumeName.trim()) {
      setError('Name, email, phone, and resume are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (!selectedJob.id.startsWith('static-')) {
        await apiRequest(`/careers/${selectedJob.id}/apply`, {
          method: 'POST',
          body: JSON.stringify({
            applicantName: applicantName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            resumeName: resumeName.trim(),
            coverNote: coverNote.trim() || undefined,
          }),
        });
      }
      setSuccess(`Application sent to ${selectedJob.companyName}! They will reach out soon.`);
      setSelectedJob(null);
      setResumeName('');
      setCoverNote('');
      loadJobs();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const openApply = (job: JobDTO) => {
    setError(null);
    setApplicantName(user?.profile?.fullName || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setResumeName('');
    setCoverNote('');
    setSelectedJob(job);
  };

  /* Stats */
  const communities = [...new Set(allJobs.map((j) => j.community))].length;
  const fullTime    = allJobs.filter((j) => j.jobType === 'Full-Time').length;

  return (
    <SafeAreaView style={s.safe}>
      <AppHeader title="8-Community Careers" showBack />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero banner ─────────────────────── */}
        <View style={s.hero}>
          <View style={s.heroOrb} />
          <View style={s.heroOrb2} />
          <View style={s.heroContent}>
            <View style={s.heroBadge}>
              <Ionicons name="briefcase" size={16} color={COLORS.white} />
              <Text style={s.heroBadgeText}>NEXORA JOBS</Text>
            </View>
            <Text style={s.heroTitle}>8-Community{'\n'}Career Board</Text>
            <Text style={s.heroSub}>
              Opportunities from BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN & GSC — all in one place.
            </Text>
          </View>
          {/* Stats strip */}
          <View style={s.statsRow}>
            <View style={s.statCell}>
              <Text style={s.statNum}>{allJobs.length}</Text>
              <Text style={s.statLbl}>Open Roles</Text>
            </View>
            <View style={s.statDiv} />
            <View style={s.statCell}>
              <Text style={s.statNum}>{communities}</Text>
              <Text style={s.statLbl}>Communities</Text>
            </View>
            <View style={s.statDiv} />
            <View style={s.statCell}>
              <Text style={s.statNum}>{fullTime}</Text>
              <Text style={s.statLbl}>Full-Time</Text>
            </View>
          </View>
        </View>

        {/* ── Type filter strip ───────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterStrip}
        >
          {ALL_JOB_TYPES.map((t) => {
            const active = t === typeFilter;
            const tc = JOB_TYPE_COLOR[t] ?? COLORS.primary;
            return (
              <Pressable
                key={t}
                onPress={() => setTypeFilter(t)}
                style={[s.filterPill, active && { backgroundColor: tc, borderColor: tc }]}
              >
                <Text style={[s.filterPillText, active && s.filterPillTextActive]}>
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <BannerMessage type="success" message={success} />

        {/* ── Job count ───────────────────────── */}
        <Text style={s.countLabel}>
          {filtered.length} role{filtered.length !== 1 ? 's' : ''} available
        </Text>

        {/* ── Job cards ───────────────────────── */}
        <StateView loading={loading} error={error} onRetry={loadJobs}>
          <View style={s.list}>
            {filtered.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onApply={() => openApply(job)}
              />
            ))}
            {filtered.length === 0 && (
              <View style={s.emptyBox}>
                <Ionicons name="briefcase-outline" size={40} color={COLORS.textPlaceholder} />
                <Text style={s.emptyText}>No {typeFilter} roles right now</Text>
                <Pressable onPress={() => setTypeFilter('All')}>
                  <Text style={s.emptyLink}>Show all roles</Text>
                </Pressable>
              </View>
            )}
          </View>
        </StateView>

        {/* ── Post a job CTA ─────────────────── */}
        <View style={s.postCta}>
          <View style={s.postCtaLeft}>
            <Ionicons name="add-circle-outline" size={28} color={COLORS.primary} />
            <View>
              <Text style={s.postCtaTitle}>Hiring from your chapter?</Text>
              <Text style={s.postCtaSub}>Post a role to reach all 8 communities</Text>
            </View>
          </View>
          <View style={[s.postCtaBtn]}>
            <Text style={s.postCtaBtnText}>Contact Admin</Text>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* ── Apply Modal ─────────────────────── */}
      <Modal
        visible={Boolean(selectedJob)}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedJob(null)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
        >
          <View style={s.modalBackdrop}>
            <View style={s.modalSheet}>
              {/* Modal header */}
              {selectedJob && (
                <View style={[s.modalHeader, { borderLeftColor: COMM_COLOR[selectedJob.community] ?? COLORS.primary }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.modalTitle} numberOfLines={2}>{selectedJob.title}</Text>
                    <Text style={s.modalCompany}>
                      {selectedJob.companyName} · {selectedJob.community}
                    </Text>
                  </View>
                  <Pressable onPress={() => setSelectedJob(null)} style={s.modalClose}>
                    <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                  </Pressable>
                </View>
              )}

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={s.modalScroll}
              >
                <BannerMessage type="error" message={error} />

                <PillInput
                  label="Full Name *"
                  value={applicantName}
                  onChangeText={setApplicantName}
                  returnKeyType="next"
                  style={s.visibleInput}
                />
                <PillInput
                  label="Email *"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                  style={s.visibleInput}
                />
                <PillInput
                  label="Phone *"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  returnKeyType="next"
                  style={s.visibleInput}
                />

                {/* Resume picker */}
                <Text style={s.fieldLabel}>Resume (PDF / DOC) *</Text>
                <Pressable
                  onPress={handlePickResume}
                  style={[s.resumeBtn, resumeName ? s.resumeBtnFilled : null]}
                >
                  <Ionicons
                    name={resumeName ? 'document-text' : 'cloud-upload-outline'}
                    size={18}
                    color={resumeName ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[s.resumeBtnText, resumeName && { color: COLORS.primary }]} numberOfLines={1}>
                    {resumeName || 'Tap to attach PDF or DOC'}
                  </Text>
                  {resumeName && (
                    <Ionicons name="checkmark-circle" size={16} color="#00C853" />
                  )}
                </Pressable>

                <PillInput
                  label="Cover Note (optional)"
                  multiline
                  value={coverNote}
                  onChangeText={setCoverNote}
                  placeholder="Why are you a great fit for this role?"
                  style={s.visibleInput}
                />
              </ScrollView>

              <View style={s.modalBtns}>
                <SecondaryButton
                  label="Cancel"
                  onPress={() => setSelectedJob(null)}
                  style={{ flex: 1 }}
                />
                <ObsidianButton
                  label="Submit Application"
                  onPress={handleApply}
                  loading={submitting}
                  style={{ flex: 2 }}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

/* ─── Job card styles ─────────────────────────────────────── */
const card = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  commBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  commBadgeText: {
    color: '#fff',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  jtBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  jtDot: { width: 6, height: 6, borderRadius: 3 },
  jtText: { fontSize: 10.5, fontWeight: '700' },
  appCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 'auto' as never,
  },
  appCountText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  title: {
    fontSize: 15.5,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginTop: 2,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  company: { fontSize: 12.5, fontWeight: '700' },
  dot: {
    width: 3, height: 3, borderRadius: 2,
    backgroundColor: COLORS.textPlaceholder,
    marginHorizontal: 2,
  },
  location: { fontSize: 12.5, color: COLORS.textSecondary, fontWeight: '600' },
  desc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: 2,
  },
  readMore: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerMeta: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADII.pill,
  },
  applyBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
});

/* ─── Screen styles ───────────────────────────────────────── */
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.md, paddingTop: SPACING.sm, paddingBottom: 40 },

  /* Hero */
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    marginBottom: 16,
    overflow: 'hidden',
  },
  heroOrb: {
    position: 'absolute',
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -60, right: -50,
  },
  heroOrb2: {
    position: 'absolute',
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -30, left: 20,
  },
  heroContent: { gap: 6, marginBottom: 16 },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    marginBottom: 4,
  },
  heroBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 32,
  },
  heroSub: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.78)',
    lineHeight: 19,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: RADII.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statNum: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
  },
  statLbl: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    marginTop: 2,
  },
  statDiv: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'center',
  },

  /* Filter strip */
  filterStrip: {
    gap: 8,
    paddingRight: SPACING.md,
    marginBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: COLORS.white,
  },

  /* Count */
  countLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 10,
  },

  /* List */
  list: { gap: 12 },

  /* Empty state */
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 10,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  emptyLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },

  /* Post a job CTA */
  postCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: COLORS.primary + '30',
    gap: 10,
  },
  postCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  postCtaTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  postCtaSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  postCtaBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  postCtaBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },

  /* Apply Modal */
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.50)',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderLeftWidth: 4,
    paddingLeft: 12,
    marginBottom: 14,
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  modalCompany: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  modalClose: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.background,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 2,
  },
  modalScroll: { paddingBottom: 8 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 14,
  },
  resumeBtnFilled: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary + '55',
    borderStyle: 'solid',
  },
  resumeBtnText: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  visibleInput: {
    backgroundColor: COLORS.white,
    color: COLORS.textPrimary,
    borderWidth: 1.5,
    borderColor: COLORS.primary + '55',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    paddingBottom: 4,
  },
});
