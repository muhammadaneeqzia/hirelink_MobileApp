// SavedJobsScreen.js - Saved jobs screen for job seekers
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getSavedJobs, unsaveJob } from '../lib/users/savedJobs';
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

// Saved Job Card Component
const SavedJobCard = ({ job, onPress, onRemove, colors }) => {
  return (
    <TouchableOpacity
      style={[
        styles.jobCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.jobHeader}>
        <View style={styles.jobInfo}>
          <Text style={[styles.jobTitle, { color: colors.text }]} numberOfLines={2}>
            {job.title}
          </Text>
          <Text style={[styles.companyName, { color: colors.textSecondary }]}>
            {job.company}
          </Text>
        </View>
        <TouchableOpacity onPress={onRemove}>
          <MaterialIcons name="bookmark" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.jobDetails}>
        <View style={styles.jobDetailItem}>
          <MaterialIcons name="location-on" size={16} color={colors.textSecondary} />
          <Text style={[styles.jobDetailText, { color: colors.textSecondary }]}>
            {job.location}
          </Text>
        </View>
        {job.salary && (
          <View style={styles.jobDetailItem}>
            <MaterialIcons name="attach-money" size={16} color={colors.textSecondary} />
            <Text style={[styles.jobDetailText, { color: colors.textSecondary }]}>
              {job.salary}
            </Text>
          </View>
        )}
        <View style={styles.jobDetailItem}>
          <MaterialIcons name="schedule" size={16} color={colors.textSecondary} />
          <Text style={[styles.jobDetailText, { color: colors.textSecondary }]}>
            {job.type}
          </Text>
        </View>
      </View>

      <View style={styles.jobFooter}>
        <Text style={[styles.savedDate, { color: colors.textTertiary }]}>
          Saved {job.savedDate}
        </Text>
        <TouchableOpacity
          style={[styles.applyButton, { backgroundColor: colors.primary }]}
          onPress={onPress}
        >
          <Text style={[styles.applyButtonText, { color: colors.textInverse }]}>
            Apply Now
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function SavedJobsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savedJobs, setSavedJobs] = useState([]);

  // Load saved jobs on mount
  useEffect(() => {
    loadSavedJobs();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadSavedJobs();
    });
    return unsubscribe;
  }, [navigation]);

  const loadSavedJobs = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        setLoading(false);
        return;
      }

      const result = await getSavedJobs(userId);
      if (result.success && result.savedJobs) {
        // Map saved jobs to display format
        const mappedJobs = result.savedJobs
          .filter(item => item.posts && item.posts.status === 'active') // Only show active jobs
          .map(item => {
            const post = item.posts;
            return {
              id: post.id,
              savedJobId: item.id,
              title: post.job_title || post.title || 'Job Title',
              company: post.users?.full_name || 'Company',
              location: post.job_location || 'Location not specified',
              salary: post.job_salary || 'Salary not specified',
              type: 'Full-time',
              savedDate: formatTime(item.created_at),
              post: post,
            };
          });
        setSavedJobs(mappedJobs);
      } else {
        showError(result.error || 'Failed to load saved jobs');
        setSavedJobs([]);
      }
    } catch (error) {
      console.error('Load saved jobs error:', error);
      showError('Failed to load saved jobs');
      setSavedJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSavedJobs();
    setRefreshing(false);
  };

  const handleJobPress = (job) => {
    navigation.navigate('JobDetails', { jobId: job.id });
  };

  const handleRemove = async (job) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const result = await unsaveJob(userId, job.id);
      if (result.success) {
        setSavedJobs(savedJobs.filter((j) => j.id !== job.id));
        showSuccess('Job unsaved');
      } else {
        showError(result.error || 'Failed to unsave job');
      }
    } catch (error) {
      console.error('Remove saved job error:', error);
      showError('Failed to unsave job');
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Saved Jobs
        </Text>
        <View style={styles.statsContainer}>
          <View
            style={[
              styles.statBadge,
              { backgroundColor: themeColors.primary + '20' },
            ]}
          >
            <Text style={[styles.statText, { color: themeColors.primary }]}>
              {savedJobs.length}
            </Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading saved jobs...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {savedJobs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="bookmark-border"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No saved jobs
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              Save jobs you're interested in to view them later
            </Text>
            <TouchableOpacity
              style={[styles.browseButton, { backgroundColor: themeColors.primary }]}
              onPress={() => navigation.navigate('Jobs')}
            >
              <Text style={[styles.browseButtonText, { color: themeColors.textInverse }]}>
                Browse Jobs
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.jobsContainer}>
            {savedJobs.map((job) => (
              <SavedJobCard
                key={job.id}
                job={job}
                onPress={() => handleJobPress(job)}
                onRemove={() => handleRemove(job)}
                colors={themeColors}
              />
            ))}
          </View>
          )}
        </ScrollView>
      )}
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
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 40,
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
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  browseButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  jobsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  jobCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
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
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
  },
  jobDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  jobDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDetailText: {
    fontSize: 12,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  savedDate: {
    fontSize: 12,
  },
  applyButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyButtonText: {
    fontSize: 14,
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
});
