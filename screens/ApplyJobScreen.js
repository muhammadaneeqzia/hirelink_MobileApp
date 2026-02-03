// ApplyJobScreen.js - Apply for job screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import * as DocumentPicker from 'expo-document-picker';
import { createApplication, checkApplicationExists } from '../lib/users/applications';
import { getPostById } from '../lib/users/posts';
import { getUserProfile } from '../lib/users/users';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ApplyJobScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showSuccess, showError } = useToast();
  const { jobId, job: routeJob } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [jobData, setJobData] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Load job data and user CV on mount
  useEffect(() => {
    loadJobData();
    loadUserCV();
  }, []);

  const loadUserCV = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const profileResult = await getUserProfile(userId);
      if (profileResult.success && profileResult.user && profileResult.user.cv_Url) {
        // Auto-load user's CV from profile
        setResume({
          name: 'Profile CV',
          size: 0,
          uri: profileResult.user.cv_Url,
          mimeType: 'application/pdf',
          fromProfile: true, // Flag to indicate it's from profile
        });
      }
    } catch (error) {
      console.error('Load user CV error:', error);
    }
  };

  const loadJobData = async () => {
    try {
      setLoading(true);
      
      // If job data is passed directly, use it
      if (routeJob && !jobId) {
        setJobData(routeJob);
        setLoading(false);
        return;
      }

      // Otherwise, fetch from database
      if (jobId) {
        const result = await getPostById(jobId);
        if (result.success && result.post) {
          setJobData(result.post);
          
          // Check if user has already applied
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            const checkResult = await checkApplicationExists(userId, jobId);
            if (checkResult.success && checkResult.hasApplied) {
              setHasApplied(true);
              Alert.alert(
                'Already Applied',
                'You have already applied for this job.',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            }
          }
        } else {
          showError(result.error || 'Failed to load job details');
        }
      }
    } catch (error) {
      console.error('Load job data error:', error);
      showError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handlePickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const file = result.assets[0];
        setResume({
          name: file.name,
          size: file.size,
          uri: file.uri,
          mimeType: file.mimeType,
        });
        showSuccess('Resume selected successfully');
      }
    } catch (error) {
      console.error('Document picker error:', error);
      showError('Failed to pick resume');
    }
  };

  const handleSubmit = async () => {
    if (!coverLetter.trim()) {
      showError('Please write a cover letter');
      return;
    }

    if (hasApplied) {
      showError('You have already applied for this job');
      return;
    }

    try {
      setIsSubmitting(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      if (!jobId && !jobData?.id) {
        showError('Job information not found');
        return;
      }

      const postId = jobId || jobData.id;

      // Check again if user has applied
      const checkResult = await checkApplicationExists(userId, postId);
      if (checkResult.success && checkResult.hasApplied) {
        showError('You have already applied for this job');
        setIsSubmitting(false);
        return;
      }

      // Get user profile for experience
      const profileResult = await getUserProfile(userId);
      const experience = profileResult.success ? profileResult.user?.about || null : null;

      // Use resume URL - if from profile, use cv_Url, otherwise use uploaded resume URI
      let resumeUrl = null;
      if (resume) {
        if (resume.fromProfile) {
          // Use profile CV URL
          resumeUrl = profileResult.user?.cv_Url || null;
        } else {
          // TODO: Upload resume to storage bucket and get URL
          // For now, using the local URI (will need to upload to storage)
          resumeUrl = resume.uri || null;
        }
      } else {
        // Fallback to profile CV if no resume selected
        resumeUrl = profileResult.user?.cv_Url || null;
      }

      const result = await createApplication(userId, postId, {
        cover_letter: coverLetter.trim(),
        resume_url: resumeUrl,
        experience: experience,
      });

      if (result.success) {
        showSuccess('Application submitted successfully!');
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      } else {
        if (result.error?.includes('unique') || result.error?.includes('already')) {
          showError('You have already applied for this job');
        } else {
          showError(result.error || 'Failed to submit application');
        }
      }
    } catch (error) {
      console.error('Submit application error:', error);
      showError('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!jobData) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.emptyContainer}>
          <MaterialIcons name="work-outline" size={64} color={themeColors.textTertiary} />
          <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
            Job not found
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: themeColors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backButtonText, { color: themeColors.textInverse }]}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const jobTitle = jobData.job_title || jobData.title || 'Job Title';
  const companyName = jobData.users?.full_name || 'Company';
  const jobLocation = jobData.job_location || 'Location not specified';
  const jobSalary = jobData.job_salary || 'Salary not specified';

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
            {jobTitle}
          </Text>
          <Text style={[styles.companyName, { color: themeColors.textSecondary }]}>
            {companyName}
          </Text>
          <View style={styles.jobDetails}>
            <View style={styles.jobDetailItem}>
              <MaterialIcons name="location-on" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                {jobLocation}
              </Text>
            </View>
            <View style={styles.jobDetailItem}>
              <MaterialIcons name="attach-money" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                {jobSalary}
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
            onChangeText={(text) => {
              if (text.length <= 2000) {
                setCoverLetter(text);
              }
            }}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
            maxLength={2000}
          />
          <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
            {coverLetter.length}/2000 characters
          </Text>
        </View>

        {/* Resume Upload */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: themeColors.text }]}>
            Resume
          </Text>
          <Text style={[styles.labelHint, { color: themeColors.textTertiary }]}>
            {resume?.fromProfile 
              ? 'Using your profile CV. You can upload a different resume if needed.'
              : 'Upload your resume (PDF format) or use your profile CV'}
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
                  {resume.fromProfile ? (
                    <Text style={[styles.uploadFileSize, { color: themeColors.primary }]}>
                      From Profile
                    </Text>
                  ) : (
                    <Text style={[styles.uploadFileSize, { color: themeColors.textSecondary }]}>
                      {resume.size > 0 ? `${(resume.size / 1024).toFixed(2)} KB` : 'Uploaded'}
                    </Text>
                  )}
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
            <>
              <ActivityIndicator size="small" color={themeColors.textInverse} />
              <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
                Submitting...
              </Text>
            </>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
