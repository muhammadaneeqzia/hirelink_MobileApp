// ApplicationDetailsScreen.js - Screen to view application details
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { markApplicationViewed, updateApplicationStatus } from '../lib/users/applications';
import {
  APPLICATION_STATUS_FLOW,
  getApplicationStatusActionLabel,
  getApplicationStatusColor,
  getApplicationStatusLabel,
  getNextApplicationStatuses,
  normalizeApplicationStatus,
} from '../lib/users/applicationStatus';
import { getUserProfile } from '../lib/users/users';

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

export default function ApplicationDetailsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showSuccess, showError } = useToast();
  const { application } = route.params || {};
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [currentApplication, setCurrentApplication] = useState(application);
  
  // Log initial application data
  useEffect(() => {
    console.log('ApplicationDetailsScreen mounted with application:', {
      hasApplication: !!application,
      applicationId: application?.id,
      applicantId: application?.applicant_id,
      hasApplicants: !!application?.applicants,
      applicantsId: application?.applicants?.id,
    });
  }, []);

  // Map database structure to expected format
  const mapApplicationData = (app) => {
    if (!app) return null;
    
    const applicant = app.applicants || {};
    const post = app.posts || {};
    
    // Ensure we get applicant_id from the app object
    const applicantId = app.applicant_id || applicant.id || null;
    
    console.log('Mapping application data:', {
      appId: app.id,
      applicant_id: app.applicant_id,
      applicantIdFromApp: app.applicant_id,
      applicantIdFromNested: applicant.id,
      finalApplicantId: applicantId,
    });
    
    return {
      id: app.id,
      applicantId: applicantId, // Use the extracted applicantId
      applicantName: applicant.full_name || 'Applicant',
      email: applicant.email || '',
      phone: applicant.phone || '',
      jobTitle: post.job_title || post.title || 'Job Title',
      experience: app.experience || '',
      status: app.status || 'pending',
      appliedDate: formatTime(app.created_at),
      hasResume: !!app.resume_url,
      resumeUrl: app.resume_url,
      coverLetter: app.cover_letter || '',
      skills: [], // Skills not in database yet
      education: '', // Education not in database yet
      currentPosition: '', // Current position not in database yet
      // Keep original data for reference
      originalData: app,
    };
  };

  useEffect(() => {
    if (application?.id) {
      markApplicationViewed(application.id).then((result) => {
        if (result.success && result.application) {
          setCurrentApplication((prev) => ({
            ...(prev || application),
            status: result.application.status,
          }));
        }
      });
    }
  }, [application?.id]);

  // Update current application when route params change
  useEffect(() => {
    if (application) {
      console.log('Application received in ApplicationDetailsScreen:', {
        id: application.id,
        applicant_id: application.applicant_id,
        applicants: application.applicants,
        hasApplicants: !!application.applicants,
      });
      setCurrentApplication(application);
    }
  }, [application]);

  const applicationData = mapApplicationData(currentApplication) || {
    id: '1',
    applicantId: '1', // Fallback applicant ID
    applicantName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    jobTitle: 'Senior Software Engineer',
    experience: '5',
    status: 'pending',
    appliedDate: '2 days ago',
    hasResume: true,
    coverLetter: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Software Engineer position at your company. With over 5 years of experience in full-stack development, I am confident that I would be a valuable addition to your team.

Throughout my career, I have worked on various projects involving React, Node.js, and cloud technologies. I have a proven track record of delivering high-quality software solutions and collaborating effectively with cross-functional teams.

I am particularly drawn to this opportunity because of your company's innovative approach to technology and commitment to excellence. I am excited about the possibility of contributing to your team's success.

Thank you for considering my application. I look forward to the opportunity to discuss how my skills and experience align with your needs.

Best regards,
John Doe`,
    skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB', 'PostgreSQL'],
    education: 'Bachelor of Science in Computer Science - MIT (2018)',
    currentPosition: 'Senior Software Engineer at Tech Corp',
  };

  const handleViewProfile = () => {
    // Get applicant ID from multiple possible sources
    let applicantId = null;
    
    console.log('🔍 [View Profile] Current application data:', {
      routeParams: route.params,
      application: application,
      currentApplication: currentApplication,
      applicationData: applicationData,
      applicantIdFromData: applicationData?.applicantId,
      applicantIdFromCurrent: currentApplication?.applicant_id,
      applicantsId: currentApplication?.applicants?.id,
      applicationId: application?.id,
      currentApplicationId: currentApplication?.id,
    });
    
    // Priority 1: Try from route params application directly (most reliable)
    if (application && application.applicant_id) {
      applicantId = application.applicant_id;
      console.log('✅ [View Profile] Using applicant_id from route.params.application:', applicantId);
    }
    // Priority 2: Try from current application's applicant_id
    else if (currentApplication && currentApplication.applicant_id) {
      applicantId = currentApplication.applicant_id;
      console.log('✅ [View Profile] Using applicant_id from currentApplication:', applicantId);
    }
    // Priority 3: Try from applicants nested object (from joined query)
    else if (currentApplication && currentApplication.applicants && currentApplication.applicants.id) {
      applicantId = currentApplication.applicants.id;
      console.log('✅ [View Profile] Using applicants.id from currentApplication:', applicantId);
    }
    // Priority 4: Try from route params applicants
    else if (application && application.applicants && application.applicants.id) {
      applicantId = application.applicants.id;
      console.log('✅ [View Profile] Using applicants.id from route.params.application:', applicantId);
    }
    // Priority 5: Try from mapped application data
    else if (applicationData && applicationData.applicantId) {
      applicantId = applicationData.applicantId;
      console.log('✅ [View Profile] Using applicantId from applicationData:', applicantId);
    }
    // Last resort: should not happen
    else {
      console.error('❌ [View Profile] Applicant ID not found in any source. Full data:', {
        applicationData,
        currentApplication,
        application: route.params?.application,
        routeParams: route.params,
      });
      showError('Unable to find applicant information. Please try again.');
      return;
    }
    
    // Validate applicant ID format (should be UUID)
    if (!applicantId) {
      console.error('❌ [View Profile] Applicant ID is null or undefined');
      showError('Unable to find applicant information. Please try again.');
      return;
    }
    
    // Make sure we're not using application ID instead of applicant ID
    if (applicantId === application?.id || applicantId === currentApplication?.id) {
      console.error('❌ [View Profile] ERROR: Using application ID instead of applicant ID!', {
        applicantId,
        applicationId: application?.id,
        currentApplicationId: currentApplication?.id,
      });
      showError('Invalid applicant ID. Please contact support.');
      return;
    }
    
    console.log('✅ [View Profile] Final applicantId to navigate:', applicantId);
    console.log('✅ [View Profile] Applicant ID type:', typeof applicantId);
    console.log('✅ [View Profile] Applicant ID length:', applicantId?.length);
    
    // Navigate directly - let ApplicantProfileScreen handle errors gracefully
    // The screen will show appropriate error if user doesn't exist
    console.log('✅ [View Profile] Navigating to ApplicantProfile with applicantId:', applicantId);
    navigation.navigate('ApplicantProfile', { applicantId });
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

  const handleDownloadResume = async () => {
    if (!applicationData.resumeUrl) {
      Alert.alert('Resume', 'No resume available for this application');
      return;
    }

    try {
      // Open the resume URL in browser or download
      const canOpen = await Linking.canOpenURL(applicationData.resumeUrl);
      if (canOpen) {
        await Linking.openURL(applicationData.resumeUrl);
        showSuccess('Opening resume...');
      } else {
        showError('Unable to open resume URL');
      }
    } catch (error) {
      console.error('Open resume error:', error);
      showError('Failed to open resume');
    }
  };

  const handleContact = (type) => {
    if (type === 'email') {
      Linking.openURL(`mailto:${applicationData.email}`);
    } else if (type === 'phone') {
      Linking.openURL(`tel:${applicationData.phone}`);
    }
  };

  const handleStatusChange = async (newStatus) => {
    Alert.alert(
      'Change Status',
      `Are you sure you want to mark this application as ${getApplicationStatusLabel(newStatus)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setUpdating(true);
              const result = await updateApplicationStatus(applicationData.id, newStatus);
              
              if (result.success) {
                // Update local state
                setCurrentApplication({
                  ...currentApplication,
                  status: newStatus,
                });
                showSuccess(`Application status updated to ${getApplicationStatusLabel(newStatus)}`);
                
                // Notify parent screen to refresh if needed
                navigation.setParams({
                  application: {
                    ...currentApplication,
                    status: newStatus,
                  },
                });
              } else {
                showError(result.error || 'Failed to update application status');
              }
            } catch (error) {
              console.error('Update status error:', error);
              showError('Failed to update application status');
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => getApplicationStatusColor(status, themeColors);
  const normalizedStatus = normalizeApplicationStatus(applicationData?.status);
  const nextStatuses = getNextApplicationStatuses(applicationData?.status);

  if (!applicationData) {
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
        {/* Applicant Info Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.applicantHeader}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <Text style={[styles.avatarText, { color: themeColors.primary }]}>
                {(applicationData.applicantName || 'A').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.applicantInfo}>
              <Text style={[styles.applicantName, { color: themeColors.text }]}>
                {applicationData.applicantName}
              </Text>
              <Text style={[styles.jobTitle, { color: themeColors.textSecondary }]}>
                {applicationData.jobTitle}
              </Text>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(applicationData.status) + '20' },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(applicationData.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(applicationData.status) },
                    ]}
                  >
                    {getApplicationStatusLabel(applicationData.status)}
                  </Text>
                </View>
                <View style={styles.dateInfo}>
                  <MaterialIcons
                    name="schedule"
                    size={14}
                    color={themeColors.textTertiary}
                  />
                  <Text style={[styles.dateInfoText, { color: themeColors.textTertiary }]}>
                    {applicationData.appliedDate}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.profileActions}>
            <TouchableOpacity
              style={[styles.viewProfileButton, { borderColor: themeColors.primary }]}
              onPress={handleViewProfile}
            >
              <View
                style={[
                  styles.profileButtonIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="person" size={20} color={themeColors.primary} />
              </View>
              <Text style={[styles.viewProfileText, { color: themeColors.primary }]}>
                View Full Profile
              </Text>
              <MaterialIcons name="arrow-forward" size={18} color={themeColors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Information */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <MaterialIcons name="contact-mail" size={24} color={themeColors.primary} />
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Contact Information
            </Text>
          </View>
          <View style={styles.contactRow}>
            <TouchableOpacity
              style={[
                styles.contactItem,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => handleContact('email')}
            >
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="email" size={20} color={themeColors.primary} />
              </View>
              <View style={styles.contactTextContainer}>
                <Text style={[styles.contactLabel, { color: themeColors.textTertiary }]}>
                  Email
                </Text>
                <Text style={[styles.contactText, { color: themeColors.text }]}>
                  {applicationData.email}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={themeColors.textTertiary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.contactItem,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => handleContact('phone')}
            >
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: themeColors.accent + '20' },
                ]}
              >
                <MaterialIcons name="phone" size={20} color={themeColors.accent} />
              </View>
              <View style={styles.contactTextContainer}>
                <Text style={[styles.contactLabel, { color: themeColors.textTertiary }]}>
                  Phone
                </Text>
                <Text style={[styles.contactText, { color: themeColors.text }]}>
                  {applicationData.phone}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={themeColors.textTertiary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Resume Section */}
        {applicationData.hasResume && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="description" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Resume</Text>
            </View>
            <View style={styles.resumeInfo}>
              <MaterialIcons name="picture-as-pdf" size={32} color={themeColors.error} />
              <Text style={[styles.resumeInfoText, { color: themeColors.textSecondary }]}>
                Resume.pdf
              </Text>
            </View>
            <View style={styles.resumeActions}>
              <TouchableOpacity
                style={[styles.resumeButton, { backgroundColor: themeColors.primary }]}
                onPress={handleViewResume}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={themeColors.textInverse} />
                ) : (
                  <>
                    <MaterialIcons name="visibility" size={20} color={themeColors.textInverse} />
                    <Text style={[styles.resumeButtonText, { color: themeColors.textInverse }]}>
                      View Resume
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.resumeButton,
                  {
                    backgroundColor: themeColors.background,
                    borderColor: themeColors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={handleDownloadResume}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={themeColors.primary} />
                ) : (
                  <>
                    <MaterialIcons name="download" size={20} color={themeColors.primary} />
                    <Text style={[styles.resumeButtonText, { color: themeColors.primary }]}>
                      Download
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Skills */}
        {applicationData.skills && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="star" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Skills</Text>
            </View>
            <View style={styles.skillsContainer}>
              {applicationData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillTag,
                    { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={14}
                    color={themeColors.primary}
                  />
                  <Text style={[styles.skillText, { color: themeColors.primary }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Experience & Education */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <MaterialIcons name="work" size={24} color={themeColors.primary} />
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Experience & Education
            </Text>
          </View>
          {applicationData.currentPosition && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="work" size={20} color={themeColors.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Current Position
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.currentPosition}
                </Text>
              </View>
            </View>
          )}
          {applicationData.experience && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.accent + '20' },
                ]}
              >
                <MaterialIcons name="schedule" size={20} color={themeColors.accent} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Experience
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.experience} years of experience
                </Text>
              </View>
            </View>
          )}
          {applicationData.education && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.accentSecondary + '20' },
                ]}
              >
                <MaterialIcons name="school" size={20} color={themeColors.accentSecondary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Education
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.education}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Cover Letter */}
        {applicationData.coverLetter && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="article" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                Cover Letter
              </Text>
            </View>
            <View
              style={[
                styles.coverLetterContainer,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <Text style={[styles.coverLetterText, { color: themeColors.textSecondary }]}>
                {applicationData.coverLetter}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Application Tracking
          </Text>
          <View style={styles.statusFlowRow}>
            {APPLICATION_STATUS_FLOW.map((status) => {
              const isActive = normalizedStatus === status;
              const isComplete =
                APPLICATION_STATUS_FLOW.indexOf(status) <=
                APPLICATION_STATUS_FLOW.indexOf(normalizedStatus);

              return (
                <View key={status} style={styles.statusFlowItem}>
                  <View
                    style={[
                      styles.statusFlowDot,
                      {
                        backgroundColor: isComplete
                          ? getStatusColor(status)
                          : themeColors.border,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusFlowLabel,
                      {
                        color: isActive ? themeColors.text : themeColors.textSecondary,
                      },
                    ]}
                  >
                    {getApplicationStatusLabel(status)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.actionButtons}>
          {nextStatuses
            .filter((status) => status !== 'rejected')
            .map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.actionButton,
                  {
                    backgroundColor:
                      status === 'shortlisted' ? '#4CAF50' : themeColors.primary,
                    marginBottom: 12,
                  },
                ]}
                onPress={() => handleStatusChange(status)}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color={themeColors.textInverse} />
                ) : (
                  <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                    {getApplicationStatusActionLabel(status)}
                  </Text>
                )}
              </TouchableOpacity>
            ))}

          {['shortlisted', 'viewed', 'interview'].includes(normalizedStatus) ? (
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  backgroundColor: themeColors.accent,
                  marginBottom: 12,
                },
              ]}
              onPress={() =>
                navigation.navigate('ScheduleInterview', {
                  application: currentApplication || application,
                })
              }
            >
              <MaterialIcons name="event" size={20} color={themeColors.textInverse} />
              <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                Schedule Interview
              </Text>
            </TouchableOpacity>
          ) : null}

          {normalizedStatus !== 'rejected' ? (
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  backgroundColor: themeColors.error,
                },
              ]}
              onPress={() => handleStatusChange('rejected')}
              disabled={updating}
            >
              {updating ? (
                <ActivityIndicator size="small" color={themeColors.textInverse} />
              ) : (
                <>
                  <MaterialIcons name="close" size={20} color={themeColors.textInverse} />
                  <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                    Reject Application
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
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
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateInfoText: {
    fontSize: 12,
  },
  profileActions: {
    marginTop: 8,
  },
  viewProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  profileButtonIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewProfileText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusFlowRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusFlowItem: {
    alignItems: 'center',
    width: '18%',
    minWidth: 72,
  },
  statusFlowDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  statusFlowLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  contactRow: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactTextContainer: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  contactText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resumeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.02)',
    marginBottom: 16,
  },
  resumeInfoText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resumeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  resumeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  resumeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoItemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  coverLetterContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  coverLetterText: {
    fontSize: 16,
    lineHeight: 24,
  },
  actionButtons: {
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  actionButtonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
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
});
