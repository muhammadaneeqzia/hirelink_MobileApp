// JobDetailsScreen.js - Complete job details screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getPostById } from '../lib/users/posts';
import { checkApplicationExists, oneClickApplyWithStoredResume } from '../lib/users/applications';
import { checkJobSaved, saveJob, unsaveJob } from '../lib/users/savedJobs';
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
  return date.toLocaleDateString();
};

export default function JobDetailsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const { jobId, job: routeJob } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [jobData, setJobData] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  // Load job details on mount
  useEffect(() => {
    loadJobDetails();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (jobId) {
        loadJobDetails();
      }
    });
    return unsubscribe;
  }, [navigation]);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      
      // If job data is passed directly, use it
      if (routeJob && !jobId) {
        setJobData({
          ...routeJob,
          companyId:
            routeJob.companyId ||
            routeJob.post?.user_id ||
            routeJob.user_id ||
            null,
        });
        setLoading(false);
        return;
      }

      // Otherwise, fetch from database
      if (jobId) {
        const result = await getPostById(jobId);
        if (result.success && result.post) {
          const post = result.post;
          setJobData({
            id: post.id,
            title: post.job_title || post.title || 'Job Title',
            company: post.users?.full_name || 'Company',
            location: post.job_location || 'Location not specified',
            salary: post.job_salary || 'Salary not specified',
            type: 'Full-time',
            posted: formatTime(post.created_at),
            description: post.job_description || post.content || 'No description available',
            requirements: post.job_requirements ? post.job_requirements.split('\n').filter(r => r.trim()) : [],
            skills: post.job_requirements ? post.job_requirements.split(',').slice(0, 5) : [],
            companyId: post.user_id,
            post: post,
          });

          // Check if user has applied and saved
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            // Check if applied
            const checkResult = await checkApplicationExists(userId, post.id);
            if (checkResult.success) {
              setHasApplied(checkResult.hasApplied);
            }
            
            // Check if saved
            const savedResult = await checkJobSaved(userId, post.id);
            if (savedResult.success) {
              setIsSaved(savedResult.isSaved);
            }
          }
        } else {
          showError(result.error || 'Failed to load job details');
        }
      }
    } catch (error) {
      console.error('Load job details error:', error);
      showError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (hasApplied) {
      navigation.navigate('MyApplications');
    } else if (jobData) {
      navigation.navigate('ApplyJob', { jobId: jobData.id, job: jobData.post || jobData });
    }
  };

  const handleOneClickApply = async () => {
    if (hasApplied) {
      navigation.navigate('MyApplications');
      return;
    }

    if (!jobData?.id) {
      showError('Job information not found');
      return;
    }

    try {
      setIsApplying(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('Please login to apply');
        return;
      }

      const result = await oneClickApplyWithStoredResume(userId, jobData.id);
      if (result.success) {
        setHasApplied(true);
        showSuccess('Application submitted with your saved resume');
      } else if (result.error?.includes('resume')) {
        showError(result.error);
        navigation.navigate('ApplyJob', { jobId: jobData.id, job: jobData.post || jobData });
      } else {
        showError(result.error || 'Failed to apply');
      }
    } catch (error) {
      console.error('One-click apply error:', error);
      showError('Failed to apply');
    } finally {
      setIsApplying(false);
    }
  };

  const handleViewCompany = () => {
    if (jobData?.companyId) {
      navigation.navigate('CompanyProfileView', { companyId: jobData.companyId });
    }
  };

  const handleSaveJob = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('Please login to save jobs');
        return;
      }

      if (!jobData?.id) {
        showError('Job information not found');
        return;
      }

      if (isSaved) {
        // Unsave job
        const result = await unsaveJob(userId, jobData.id);
        if (result.success) {
          setIsSaved(false);
          showSuccess('Job unsaved');
        } else {
          showError(result.error || 'Failed to unsave job');
        }
      } else {
        // Save job
        const result = await saveJob(userId, jobData.id);
        if (result.success) {
          setIsSaved(true);
          showSuccess('Job saved');
        } else {
          showError(result.error || 'Failed to save job');
        }
      }
    } catch (error) {
      console.error('Save job error:', error);
      showError('Failed to save job');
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
            Loading job details...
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
        <TouchableOpacity onPress={handleSaveJob}>
          <MaterialIcons
            name={isSaved ? 'bookmark' : 'bookmark-border'}
            size={24}
            color={isSaved ? themeColors.primary : themeColors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Job Header */}
        <View style={styles.jobHeader}>
          <Text style={[styles.jobTitle, { color: themeColors.text }]}>
            {jobData.title}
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
                {(jobData.company || 'C').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.companyInfo}>
              <Text style={[styles.companyName, { color: themeColors.text }]}>
                {jobData.company}
              </Text>
              <Text style={[styles.viewCompanyText, { color: themeColors.primary }]}>
                View Company Profile →
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Job Details */}
        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.detailRow}>
            <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.location}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="attach-money" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.salary}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="schedule" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.type}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="access-time" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              Posted {jobData.posted}
            </Text>
          </View>
        </View>

        {/* Skills */}
        {jobData.skills && jobData.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Required Skills
            </Text>
            <View style={styles.skillsContainer}>
              {jobData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillTag,
                    { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <Text style={[styles.skillText, { color: themeColors.primary }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Job Description
          </Text>
          <Text style={[styles.descriptionText, { color: themeColors.text }]}>
            {jobData.description}
          </Text>
        </View>

        {/* Requirements */}
        {jobData.requirements && jobData.requirements.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Requirements
            </Text>
            {jobData.requirements.map((req, index) => (
              <View key={index} style={styles.listItem}>
                <View
                  style={[
                    styles.bullet,
                    { backgroundColor: themeColors.primary },
                  ]}
                />
                <Text style={[styles.listText, { color: themeColors.text }]}>
                  {req}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Benefits */}
        {jobData.benefits && jobData.benefits.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Benefits
            </Text>
            {jobData.benefits.map((benefit, index) => (
              <View key={index} style={styles.listItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.primary}
                />
                <Text style={[styles.listText, { color: themeColors.text }]}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

        {/* Apply Button */}
      <View
        style={[
          styles.applyContainer,
          {
            backgroundColor: themeColors.background,
            borderTopColor: themeColors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.applyButton,
            {
              backgroundColor: hasApplied ? themeColors.textTertiary : themeColors.primary,
              opacity: isApplying ? 0.7 : 1,
            },
          ]}
          onPress={handleOneClickApply}
          activeOpacity={0.8}
          disabled={isApplying}
        >
          <MaterialIcons
            name={hasApplied ? 'check-circle' : 'flash-on'}
            size={20}
            color={themeColors.textInverse}
          />
          <Text style={[styles.applyButtonText, { color: themeColors.textInverse }]}>
            {hasApplied ? 'Track Application' : isApplying ? 'Applying...' : 'One-Click Apply'}
          </Text>
        </TouchableOpacity>
        {!hasApplied ? (
          <TouchableOpacity
            style={[styles.secondaryApplyButton, { borderColor: themeColors.primary }]}
            onPress={handleApply}
            activeOpacity={0.8}
          >
            <Text style={[styles.secondaryApplyButtonText, { color: themeColors.primary }]}>
              Customize Application
            </Text>
          </TouchableOpacity>
        ) : null}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  jobHeader: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  jobTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  companyLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyLogoText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  viewCompanyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  detailsCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  applyContainer: {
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
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  secondaryApplyButton: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryApplyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  applyButtonText: {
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
