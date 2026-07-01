// MyApplicationDetailsScreen.js - View complete application details
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserApplications } from '../lib/users/applications';
import { getInterviewByApplication } from '../lib/users/interviews';
import {
  APPLICATION_STATUS_FLOW,
  getApplicationStatusColor,
  getApplicationStatusLabel,
  normalizeApplicationStatus,
} from '../lib/users/applicationStatus';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return 'Recently';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)}w ago`;
  return date.toLocaleDateString();
};

export default function MyApplicationDetailsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const { applicationId, application: routeApplication } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [applicationData, setApplicationData] = useState(null);
  const [interview, setInterview] = useState(null);

  // Load application data on mount
  useEffect(() => {
    loadApplicationData();
  }, []);

  const loadApplicationData = async () => {
    try {
      setLoading(true);
      
      // If application data is passed directly, use it
      if (routeApplication && !applicationId) {
        setApplicationData(routeApplication);
        setLoading(false);
        return;
      }

      // Otherwise, fetch from database
      if (applicationId) {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          showError('User not found. Please login again.');
          setLoading(false);
          return;
        }

        // Get all user applications and find the one with matching ID
        const result = await getUserApplications(userId);
        if (result.success && result.applications) {
          const app = result.applications.find(a => a.id === applicationId);
          if (app) {
            const post = app.posts;
            setApplicationData({
              id: app.id,
              jobPostId: app.job_post_id,
              jobTitle: post?.job_title || post?.title || 'Job Title',
              company: post?.users?.full_name || 'Company',
              location: post?.job_location || 'Location not specified',
              status: app.status || 'submitted',
              appliedDate: formatTime(app.created_at),
              coverLetter: app.cover_letter || '',
              resumeUrl: app.resume_url,
              experience: app.experience,
              application: app,
            });

            const interviewResult = await getInterviewByApplication(app.id);
            if (interviewResult.success) {
              setInterview(interviewResult.interview);
            }
          } else {
            showError('Application not found');
          }
        } else {
          showError(result.error || 'Failed to load application details');
        }
      } else if (routeApplication) {
        // Use route application data
        setApplicationData(routeApplication);
      } else {
        showError('Application information not found');
      }
    } catch (error) {
      console.error('Load application data error:', error);
      showError('Failed to load application details');
    } finally {
      setLoading(false);
    }
  };

  // Fallback mock data if nothing is loaded
  const fallbackData = {
    id: '1',
    jobTitle: 'Senior Software Engineer',
    company: 'Tech Corp',
    location: 'New York, NY',
    status: 'pending',
    appliedDate: '3 days ago',
    coverLetter: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Software Engineer position at Tech Corp. With over 5 years of experience in software development and a passion for building scalable applications, I believe I would be a great fit for your team.

My experience with React, Node.js, and cloud technologies aligns perfectly with the requirements of this role. I am excited about the opportunity to contribute to Tech Corp's innovative projects.

Thank you for considering my application.

Best regards,
John Doe`,
    resume: {
      name: 'John_Doe_Resume.pdf',
      size: 245760,
    },
    portfolio: 'https://johndoe.dev',
    linkedIn: 'https://linkedin.com/in/johndoe',
    jobId: '1',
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
            Loading application details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!applicationData) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.emptyContainer}>
          <MaterialIcons name="description" size={64} color={themeColors.textTertiary} />
          <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
            Application not found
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

  const getStatusColor = (status) => getApplicationStatusColor(status, themeColors);
  const getStatusText = (status) => getApplicationStatusLabel(status);
  const normalizedStatus = normalizeApplicationStatus(applicationData.status);

  const handleViewJob = () => {
    if (applicationData.jobPostId) {
      navigation.navigate('JobDetails', { jobId: applicationData.jobPostId });
    } else {
      showError('Job information not available');
    }
  };

  const handleViewCompany = () => {
    const companyId = applicationData.application?.posts?.user_id;
    if (companyId) {
      navigation.navigate('CompanyProfileView', { companyId });
    } else {
      showError('Company information not available');
    }
  };

  const handleViewResume = () => {
    if (applicationData.resumeUrl) {
      Linking.openURL(applicationData.resumeUrl).catch(() => {
        Alert.alert('Error', 'Unable to open resume. Please check the URL.');
      });
    } else {
      Alert.alert('Resume', 'No resume available for this application');
    }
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
          Application Details
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Card */}
        <View
          style={[
            styles.statusCard,
            {
              backgroundColor: getStatusColor(applicationData.status) + '20',
              borderColor: getStatusColor(applicationData.status),
            },
          ]}
        >
          <View style={styles.statusHeader}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(applicationData.status) },
              ]}
            >
              <Text style={[styles.statusText, { color: themeColors.textInverse }]}>
                {getStatusText(applicationData.status)}
              </Text>
            </View>
            <Text style={[styles.appliedDate, { color: themeColors.textSecondary }]}>
              Applied {applicationData.appliedDate}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Application Tracking
          </Text>
          <View style={styles.trackingRow}>
            {APPLICATION_STATUS_FLOW.map((status) => {
              const isComplete =
                APPLICATION_STATUS_FLOW.indexOf(status) <=
                APPLICATION_STATUS_FLOW.indexOf(normalizedStatus);

              return (
                <View key={status} style={styles.trackingItem}>
                  <View
                    style={[
                      styles.trackingDot,
                      {
                        backgroundColor: isComplete
                          ? getStatusColor(status)
                          : themeColors.border,
                      },
                    ]}
                  />
                  <Text style={[styles.trackingLabel, { color: themeColors.textSecondary }]}>
                    {getApplicationStatusLabel(status)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {interview ? (
          <View
            style={[
              styles.interviewCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Interview Scheduled
            </Text>
            <Text style={[styles.interviewText, { color: themeColors.textSecondary }]}>
              {new Date(interview.scheduled_at).toLocaleString()}
            </Text>
            {interview.location ? (
              <Text style={[styles.interviewText, { color: themeColors.textSecondary }]}>
                Location: {interview.location}
              </Text>
            ) : null}
            {interview.meeting_link ? (
              <TouchableOpacity onPress={() => Linking.openURL(interview.meeting_link)}>
                <Text style={[styles.interviewLink, { color: themeColors.primary }]}>
                  Open meeting link
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* Job Info */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: themeColors.text }]}>Job Position</Text>
          <Text style={[styles.jobTitle, { color: themeColors.text }]}>
            {applicationData.jobTitle}
          </Text>
          <TouchableOpacity
            style={styles.companyRow}
            onPress={handleViewCompany}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.companyLogo,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <Text style={[styles.companyLogoText, { color: themeColors.primary }]}>
                {(applicationData.company || 'C').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.companyInfo}>
              <Text style={[styles.companyName, { color: themeColors.text }]}>
                {applicationData.company}
              </Text>
              <Text style={[styles.viewCompanyText, { color: themeColors.primary }]}>
                View Company →
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.jobDetails}>
            <View style={styles.jobDetailItem}>
              <MaterialIcons name="location-on" size={16} color={themeColors.textSecondary} />
              <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                {applicationData.location}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.viewJobButton, { borderColor: themeColors.primary }]}
            onPress={handleViewJob}
          >
            <Text style={[styles.viewJobButtonText, { color: themeColors.primary }]}>
              View Job Posting
            </Text>
          </TouchableOpacity>
        </View>

        {/* Cover Letter */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: themeColors.text }]}>Cover Letter</Text>
          <Text style={[styles.coverLetterText, { color: themeColors.text }]}>
            {applicationData.coverLetter}
          </Text>
        </View>

        {/* Resume */}
        {applicationData.resumeUrl && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: themeColors.text }]}>Resume</Text>
            <TouchableOpacity
              style={styles.resumeButton}
              onPress={handleViewResume}
            >
              <MaterialIcons name="description" size={24} color={themeColors.primary} />
              <View style={styles.resumeInfo}>
                <Text style={[styles.resumeName, { color: themeColors.text }]}>
                  Resume.pdf
                </Text>
                <Text style={[styles.resumeSize, { color: themeColors.textSecondary }]}>
                  Tap to view
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Experience */}
        {applicationData.experience && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: themeColors.text }]}>Experience</Text>
            <Text style={[styles.experienceText, { color: themeColors.text }]}>
              {applicationData.experience}
            </Text>
          </View>
        )}

        {/* Additional Links */}
        {(applicationData.portfolio || applicationData.linkedIn) && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: themeColors.text }]}>
              Additional Information
            </Text>
            {applicationData.portfolio && (
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => Linking.openURL(applicationData.portfolio)}
              >
                <MaterialIcons name="language" size={20} color={themeColors.primary} />
                <Text style={[styles.linkText, { color: themeColors.primary }]}>
                  {applicationData.portfolio}
                </Text>
              </TouchableOpacity>
            )}
            {applicationData.linkedIn && (
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => Linking.openURL(applicationData.linkedIn)}
              >
                <MaterialIcons name="work" size={20} color={themeColors.primary} />
                <Text style={[styles.linkText, { color: themeColors.primary }]}>
                  {applicationData.linkedIn}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Status Messages */}
        {normalizedStatus === 'shortlisted' && (
          <View
            style={[
              styles.messageCard,
              { backgroundColor: '#4CAF50' + '20', borderColor: '#4CAF50' },
            ]}
          >
            <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
            <View style={styles.messageContent}>
              <Text style={[styles.messageTitle, { color: '#4CAF50' }]}>
                Congratulations!
              </Text>
              <Text style={[styles.messageText, { color: themeColors.text }]}>
                Your application has been accepted. The company will contact you soon with next steps.
              </Text>
            </View>
          </View>
        )}

        {normalizedStatus === 'rejected' && (
          <View
            style={[
              styles.messageCard,
              { backgroundColor: themeColors.error + '20', borderColor: themeColors.error },
            ]}
          >
            <MaterialIcons name="cancel" size={24} color={themeColors.error} />
            <View style={styles.messageContent}>
              <Text style={[styles.messageTitle, { color: themeColors.error }]}>
                Application Not Selected
              </Text>
              <Text style={[styles.messageText, { color: themeColors.text }]}>
                Unfortunately, you were not selected for this position. Keep applying to other opportunities!
              </Text>
            </View>
          </View>
        )}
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
    paddingBottom: 40,
  },
  statusCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  appliedDate: {
    fontSize: 12,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  trackingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  trackingItem: {
    alignItems: 'center',
    width: '18%',
    minWidth: 72,
  },
  trackingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  trackingLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  interviewCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  interviewText: {
    fontSize: 14,
    lineHeight: 20,
  },
  interviewLink: {
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  companyLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyLogoText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  viewCompanyText: {
    fontSize: 14,
  },
  jobDetails: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  jobDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDetailText: {
    fontSize: 14,
  },
  viewJobButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  viewJobButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  coverLetterText: {
    fontSize: 14,
    lineHeight: 22,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resumeInfo: {
    flex: 1,
  },
  resumeName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  resumeSize: {
    fontSize: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  linkText: {
    fontSize: 14,
    flex: 1,
  },
  messageCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
  },
  messageContent: {
    flex: 1,
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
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
  experienceText: {
    fontSize: 14,
    lineHeight: 22,
  },
});
