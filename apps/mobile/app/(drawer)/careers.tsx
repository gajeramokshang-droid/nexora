import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  StateView,
} from '../../src/components/UI';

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

export default function CareersScreen() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobDTO[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobDTO | null>(null);

  const [applicantName, setApplicantName] = useState(
    user?.profile?.fullName || ''
  );
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [resumeName, setResumeName] = useState('');
  const [coverNote, setCoverNote] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<JobDTO[]>('/careers');
      setJobs(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handlePickResume = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword'],
      });
      if (!res.canceled && res.assets?.[0]) {
        setResumeName(res.assets[0].name);
      }
    } catch {
      setResumeName('candidate_resume.pdf');
    }
  };

  const handleApply = async () => {
    if (!selectedJob) return;
    if (
      applicantName.trim().length < 2 ||
      !email.includes('@') ||
      phone.trim().length < 8 ||
      !resumeName.trim()
    ) {
      setError('Name, email, phone, and resume file are required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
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
      setSuccess(`Application submitted to ${selectedJob.companyName}!`);
      setSelectedJob(null);
      loadJobs();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="8-Community Careers" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="success" message={success} />

        <StateView
          loading={loading}
          error={error}
          onRetry={loadJobs}
          empty={jobs.length === 0}
          emptyTitle="No open roles right now"
        >
          <View style={{ gap: 12 }}>
            {jobs.map((job) => (
              <Card key={job.id}>
                <View style={styles.topRow}>
                  <Badge label={job.community} tone="obsidian" />
                  <Badge label={job.jobType} tone="mint" />
                </View>
                <Text style={styles.title}>{job.title}</Text>
                <Text style={styles.company}>
                  {job.companyName} • {job.location}
                </Text>
                <Text style={styles.desc}>{job.description}</Text>
                <View style={styles.bottomRow}>
                  <Text style={styles.meta}>
                    {job.applicationCount} applications
                  </Text>
                  <ObsidianButton
                    label="Apply Now"
                    onPress={() => {
                      setError(null);
                      setSelectedJob(job);
                    }}
                    style={{ paddingVertical: 9, paddingHorizontal: 16 }}
                  />
                </View>
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      <Modal visible={Boolean(selectedJob)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Apply: {selectedJob?.title}</Text>
            <BannerMessage type="error" message={error} />
            <PillInput
              label="Full Name *"
              value={applicantName}
              onChangeText={setApplicantName}
            />
            <PillInput
              label="Email *"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
            />
            <PillInput
              label="Phone *"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <View style={{ marginBottom: 12, gap: 6 }}>
              <SecondaryButton
                label={
                  resumeName ? `Resume: ${resumeName}` : 'Attach Resume (PDF/DOC) *'
                }
                icon="document-attach-outline"
                onPress={handlePickResume}
              />
            </View>
            <PillInput
              label="Cover Note"
              multiline
              value={coverNote}
              onChangeText={setCoverNote}
            />
            <View style={styles.btnRow}>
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
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  topRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  company: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  desc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6, lineHeight: 19 },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  meta: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  modalSheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    padding: SPACING.lg,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 12 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
