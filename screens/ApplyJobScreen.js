// ApplyJobScreen.js - Apply for job screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function ApplyJobScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { job } = route.params || {};

  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickResume = async () => {
    // TODO: Implement document picker
    // For now, using mock data
    setResume({
      name: 'Resume.pdf',
      size: 245760,
      uri: 'file://resume.pdf',
    });
    Alert.alert('Resume Selected', 'Resume uploaded successfully');
  };

  const handleSubmit = () => {
    if (!coverLetter.trim()) {
      Alert.alert('Required', 'Please write a cover letter');
      return;
    }

    if (!resume) {
      Alert.alert('Required', 'Please upload your resume');
      return;
    }

    setIsSubmitting(true);
    // TODO: Submit application
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Success',
        'Your application has been submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }, 1500);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Apply for Job
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Job Info */}
        <View
          style={[
            styles.jobInfoCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <Text style={[styles.jobTitle, { color: themeColors.text }]}>
            {job?.title || 'Job Title'}
          </Text>
          <Text style={[styles.companyName, { color: themeColors.textSecondary }]}>
            {job?.company || 'Company Name'}
          </Text>
          <View style={styles.jobDetails}>
            <View style={styles.jobDetailItem}>
              <MaterialIcons name="location-on" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                {job?.location || 'Location'}
              </Text>
            </View>
            <View style={styles.jobDetailItem}>
              <MaterialIcons name="schedule" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                {job?.type || 'Full-time'}
              </Text>
            </View>
          </View>
        </View>

        {/* Cover Letter */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: themeColors.text }]}>
            Cover Letter <Text style={{ color: themeColors.error }}>*</Text>
          </Text>
          <Text style={[styles.labelHint, { color: themeColors.textTertiary }]}>
            Tell the employer why you're a great fit for this position
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Write your cover letter here..."
            placeholderTextColor={themeColors.textTertiary}
            value={coverLetter}
            onChangeText={setCoverLetter}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
            {coverLetter.length}/2000 characters
          </Text>
        </View>

        {/* Resume Upload */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: themeColors.text }]}>
            Resume <Text style={{ color: themeColors.error }}>*</Text>
          </Text>
          <Text style={[styles.labelHint, { color: themeColors.textTertiary }]}>
            Upload your resume (PDF format)
          </Text>
          <TouchableOpacity
            style={[
              styles.uploadButton,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: resume ? themeColors.primary : themeColors.border,
                borderWidth: resume ? 2 : 1,
              },
            ]}
            onPress={handlePickResume}
          >
            {resume ? (
              <>
                <MaterialIcons name="check-circle" size={24} color={themeColors.primary} />
                <View style={styles.uploadInfo}>
                  <Text style={[styles.uploadFileName, { color: themeColors.text }]}>
                    {resume.name}
                  </Text>
                  <Text style={[styles.uploadFileSize, { color: themeColors.textSecondary }]}>
                    {(resume.size / 1024).toFixed(2)} KB
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setResume(null)}
                  style={styles.removeButton}
                >
                  <MaterialIcons name="close" size={20} color={themeColors.error} />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <MaterialIcons name="upload-file" size={24} color={themeColors.textSecondary} />
                <Text style={[styles.uploadText, { color: themeColors.textSecondary }]}>
                  Tap to upload resume
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Submit Button */}
      <View
        style={[
          styles.submitContainer,
          {
            backgroundColor: themeColors.background,
            borderTopColor: themeColors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: themeColors.primary,
              opacity: isSubmitting ? 0.6 : 1,
            },
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
              Submitting...
            </Text>
          ) : (
            <>
              <MaterialIcons name="send" size={20} color={themeColors.textInverse} />
              <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
                Submit Application
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  jobInfoCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 16,
    marginBottom: 12,
  },
  jobDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  jobDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDetailText: {
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  labelHint: {
    fontSize: 12,
    marginBottom: 12,
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 150,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    minHeight: 80,
  },
  uploadInfo: {
    flex: 1,
  },
  uploadFileName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  uploadFileSize: {
    fontSize: 12,
  },
  uploadText: {
    fontSize: 14,
  },
  removeButton: {
    padding: 4,
  },
  submitContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
