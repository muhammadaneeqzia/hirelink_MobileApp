import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { buildCalendarUrl, scheduleInterview } from '../lib/users/interviews';
import AsyncStorage from '@react-native-async-storage/async-storage';

const parseScheduledAt = (dateValue, timeValue) => {
  const scheduledAt = new Date(`${dateValue}T${timeValue}`);
  if (Number.isNaN(scheduledAt.getTime())) {
    return null;
  }

  return scheduledAt.toISOString();
};

export default function ScheduleInterviewScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const { application } = route.params || {};
  const [dateValue, setDateValue] = useState('');
  const [timeValue, setTimeValue] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [location, setLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const jobTitle =
    application?.posts?.job_title ||
    application?.posts?.title ||
    'the role';

  const handleSchedule = async () => {
    const scheduledAt = parseScheduledAt(dateValue, timeValue);
    if (!scheduledAt) {
      showError('Enter a valid interview date and time');
      return;
    }

    if (!application?.id || !application?.applicant_id) {
      showError('Application details are missing');
      return;
    }

    try {
      setSubmitting(true);
      const companyUserId = await AsyncStorage.getItem('userId');
      if (!companyUserId) {
        showError('User not found. Please login again.');
        return;
      }

      const result = await scheduleInterview({
        applicationId: application.id,
        companyUserId,
        applicantId: application.applicant_id,
        scheduledAt,
        durationMinutes: Number(durationMinutes) || 60,
        location: location.trim() || null,
        meetingLink: meetingLink.trim() || null,
        notes: notes.trim() || null,
        jobTitle,
      });

      if (!result.success) {
        showError(result.error || 'Failed to schedule interview');
        return;
      }

      showSuccess('Interview scheduled successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Schedule interview error:', error);
      showError('Failed to schedule interview');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToCalendar = () => {
    const scheduledAt = parseScheduledAt(dateValue, timeValue);
    if (!scheduledAt) {
      showError('Enter a valid interview date and time first');
      return;
    }

    const calendarUrl = buildCalendarUrl({
      title: `Interview for ${jobTitle}`,
      scheduledAt,
      durationMinutes: Number(durationMinutes) || 60,
      location,
      meetingLink,
      notes,
    });

    Linking.openURL(calendarUrl).catch(() => {
      showError('Unable to open calendar');
    });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Schedule Interview
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
          Schedule an interview for {jobTitle}.
        </Text>

        <Text style={[styles.label, { color: themeColors.text }]}>Date</Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={themeColors.textTertiary}
          value={dateValue}
          onChangeText={setDateValue}
        />

        <Text style={[styles.label, { color: themeColors.text }]}>Time</Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="HH:MM"
          placeholderTextColor={themeColors.textTertiary}
          value={timeValue}
          onChangeText={setTimeValue}
        />

        <Text style={[styles.label, { color: themeColors.text }]}>Duration (minutes)</Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          keyboardType="number-pad"
          value={durationMinutes}
          onChangeText={setDurationMinutes}
        />

        <Text style={[styles.label, { color: themeColors.text }]}>Location</Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="Office address or interview location"
          placeholderTextColor={themeColors.textTertiary}
          value={location}
          onChangeText={setLocation}
        />

        <Text style={[styles.label, { color: themeColors.text }]}>Meeting link</Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="https://meet.example.com/room"
          placeholderTextColor={themeColors.textTertiary}
          value={meetingLink}
          onChangeText={setMeetingLink}
          autoCapitalize="none"
        />

        <Text style={[styles.label, { color: themeColors.text }]}>Notes</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="Share interview instructions or reminders"
          placeholderTextColor={themeColors.textTertiary}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: themeColors.primary }]}
          onPress={handleAddToCalendar}
        >
          <MaterialIcons name="event" size={20} color={themeColors.primary} />
          <Text style={[styles.secondaryButtonText, { color: themeColors.primary }]}>
            Add to Google Calendar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: themeColors.primary, opacity: submitting ? 0.7 : 1 }]}
          onPress={handleSchedule}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color={themeColors.textInverse} />
          ) : (
            <Text style={[styles.primaryButtonText, { color: themeColors.textInverse }]}>
              Schedule Interview
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    minHeight: 110,
    fontSize: 16,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 12,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
