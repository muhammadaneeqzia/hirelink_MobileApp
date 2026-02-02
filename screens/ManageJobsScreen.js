// ManageJobsScreen.js - Screen to manage job listings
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
import EditJobModal from '../components/EditJobModal';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import { getPosts, updatePost, deletePost } from '../lib/users/posts';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString();
};

// Job Card Component
const JobCard = ({ job, onPress, onEdit, onDelete, onToggleStatus, colors }) => {
  const isActive = job.status === 'active';
  
  return (
    <View
      style={[
        styles.jobCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.jobHeader}>
          <View style={styles.jobTitleContainer}>
            <Text style={[styles.jobTitle, { color: colors.text }]} numberOfLines={2}>
              {job.job_title || job.title || 'Untitled'}
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isActive ? '#4CAF50' + '20' : colors.error + '20',
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isActive ? '#4CAF50' : colors.error,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isActive ? '#4CAF50' : colors.error,
                  },
                ]}
              >
                {isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.jobInfo}>
          <View style={styles.jobInfoRow}>
            <MaterialIcons name="location-on" size={16} color={colors.textTertiary} />
            <Text style={[styles.jobInfoText, { color: colors.textSecondary }]}>
              {job.job_location || job.location || 'Not specified'}
            </Text>
          </View>
          {(job.job_salary || job.salary) && (
            <View style={styles.jobInfoRow}>
              <MaterialIcons name="attach-money" size={16} color={colors.textTertiary} />
              <Text style={[styles.jobInfoText, { color: colors.textSecondary }]}>
                {job.job_salary || job.salary}
              </Text>
            </View>
          )}
          <View style={styles.jobInfoRow}>
            <MaterialIcons name="schedule" size={16} color={colors.textTertiary} />
            <Text style={[styles.jobInfoText, { color: colors.textSecondary }]}>
              Posted {formatTime(job.created_at)}
            </Text>
          </View>
        </View>

        <View style={styles.jobStats}>
          <View style={styles.statItem}>
            <MaterialIcons name="visibility" size={16} color={colors.textTertiary} />
            <Text style={[styles.statText, { color: colors.textTertiary }]}>
              {job.views || 0} views
            </Text>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="people" size={16} color={colors.textTertiary} />
            <Text style={[styles.statText, { color: colors.textTertiary }]}>
              {job.comments_count || 0} applications
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.jobActions}>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: colors.primary }]}
          onPress={onEdit}
        >
          <MaterialIcons name="edit" size={18} color={colors.primary} />
          <Text style={[styles.actionBtnText, { color: colors.primary }]}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              borderColor: isActive ? colors.error : '#4CAF50',
            },
          ]}
          onPress={onToggleStatus}
        >
          <MaterialIcons
            name={isActive ? 'pause' : 'play-arrow'}
            size={18}
            color={isActive ? colors.error : '#4CAF50'}
          />
          <Text
            style={[
              styles.actionBtnText,
              {
                color: isActive ? colors.error : '#4CAF50',
              },
            ]}
          >
            {isActive ? 'Pause' : 'Activate'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: colors.error }]}
          onPress={onDelete}
        >
          <MaterialIcons name="delete" size={18} color={colors.error} />
          <Text style={[styles.actionBtnText, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function ManageJobsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'inactive'
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobs, setJobs] = useState([]);

  // Load jobs on mount
  useEffect(() => {
    loadJobs();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadJobs();
    });
    return unsubscribe;
  }, [navigation]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const result = await getPosts(userId, 'job', null);
      if (result.success && result.posts) {
        // Sort by created_at (newest first)
        const sortedJobs = result.posts.sort((a, b) => {
          return new Date(b.created_at) - new Date(a.created_at);
        });
        setJobs(sortedJobs);
      } else {
        showError(result.error || 'Failed to load jobs');
      }
    } catch (error) {
      console.error('Load jobs error:', error);
      showError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs =
    filter === 'all' ? jobs : jobs.filter((job) => job.status === filter);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadJobs();
    setRefreshing(false);
  };

  const handleJobPress = (job) => {
    // Navigate to job details or edit
    navigation.navigate('Post', { post: job, mode: 'edit' });
  };

  const handleEdit = (job) => {
    setSelectedJob(job);
    setEditModalVisible(true);
  };

  const handleDelete = (job) => {
    setSelectedJob(job);
    setDeleteModalVisible(true);
  };

  const handleSaveJob = async (updatedJob) => {
    try {
      const updates = {
        title: updatedJob.title || updatedJob.job_title,
        job_title: updatedJob.title || updatedJob.job_title,
        job_location: updatedJob.location || updatedJob.job_location,
        job_salary: updatedJob.salary || updatedJob.job_salary,
        job_description: updatedJob.description || updatedJob.job_description,
        job_requirements: updatedJob.requirements || updatedJob.job_requirements,
      };

      const result = await updatePost(updatedJob.id, updates);
      if (result.success) {
        showSuccess('Job updated successfully!');
        setEditModalVisible(false);
        setSelectedJob(null);
        await loadJobs(); // Reload jobs
      } else {
        showError(result.error || 'Failed to update job');
      }
    } catch (error) {
      console.error('Save job error:', error);
      showError('Failed to update job');
    }
  };

  const handleConfirmDelete = async () => {
    if (selectedJob) {
      try {
        const result = await deletePost(selectedJob.id);
        if (result.success) {
          showSuccess('Job deleted successfully');
          setDeleteModalVisible(false);
          setSelectedJob(null);
          await loadJobs(); // Reload jobs
        } else {
          showError(result.error || 'Failed to delete job');
        }
      } catch (error) {
        console.error('Delete job error:', error);
        showError('Failed to delete job');
      }
    }
  };

  const handleToggleStatus = async (job) => {
    try {
      const newStatus = job.status === 'active' ? 'inactive' : 'active';
      const result = await updatePost(job.id, { status: newStatus });
      if (result.success) {
        showSuccess(`Job ${newStatus === 'active' ? 'activated' : 'paused'} successfully`);
        await loadJobs(); // Reload jobs
      } else {
        showError(result.error || 'Failed to update job status');
      }
    } catch (error) {
      console.error('Toggle status error:', error);
      showError('Failed to update job status');
    }
  };

  const handleCreateJob = () => {
    navigation.navigate('Post');
  };

  const filterButtons = [
    { key: 'all', label: 'All Jobs' },
    { key: 'active', label: 'Active' },
    { key: 'inactive', label: 'Inactive' },
  ];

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
          Manage Jobs
        </Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreateJob}
        >
          <MaterialIcons name="add" size={24} color={themeColors.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View
        style={[
          styles.filterContainer,
          { backgroundColor: themeColors.background },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {filterButtons.map((btn) => (
            <TouchableOpacity
              key={btn.key}
              style={[
                styles.filterButton,
                filter === btn.key && {
                  backgroundColor: themeColors.primary,
                },
                filter !== btn.key && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setFilter(btn.key)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  {
                    color:
                      filter === btn.key ? themeColors.textInverse : themeColors.text,
                  },
                ]}
              >
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading jobs...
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
          {filteredJobs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="work-off"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No jobs found
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              {filter === 'all'
                ? 'You haven\'t posted any jobs yet'
                : `No ${filter} jobs`}
            </Text>
            <TouchableOpacity
              style={[styles.createJobButton, { backgroundColor: themeColors.primary }]}
              onPress={handleCreateJob}
            >
              <MaterialIcons name="add" size={20} color={themeColors.textInverse} />
              <Text style={[styles.createJobButtonText, { color: themeColors.textInverse }]}>
                Create Job Posting
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.statsContainer}>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: themeColors.backgroundSecondary },
                ]}
              >
                <Text style={[styles.statValue, { color: themeColors.text }]}>
                  {filteredJobs.length}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  {filter === 'all' ? 'Total Jobs' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: themeColors.backgroundSecondary },
                ]}
              >
                <Text style={[styles.statValue, { color: themeColors.text }]}>
                  {filteredJobs.reduce((sum, job) => sum + (job.comments_count || 0), 0)}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Total Applications
                </Text>
              </View>
            </View>

            <View style={styles.jobsContainer}>
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onPress={() => handleJobPress(job)}
                  onEdit={() => handleEdit(job)}
                  onDelete={() => handleDelete(job)}
                  onToggleStatus={() => handleToggleStatus(job)}
                  colors={themeColors}
                />
              ))}
            </View>
          </>
        )}
        </ScrollView>
      )}

      {/* Edit Job Modal */}
      <EditJobModal
        visible={editModalVisible}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedJob(null);
        }}
        job={selectedJob}
        onSave={handleSaveJob}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setSelectedJob(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Job Posting"
        message="Are you sure you want to delete this job posting? This action cannot be undone."
        itemName={selectedJob?.job_title || selectedJob?.title}
        confirmText="Delete Job"
        cancelText="Cancel"
      />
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
  createButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 12,
  },
  filterScrollContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
  createJobButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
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
  createJobButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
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
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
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
    marginBottom: 12,
  },
  jobTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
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
  jobInfo: {
    marginBottom: 12,
    gap: 8,
  },
  jobInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  jobInfoText: {
    fontSize: 14,
  },
  jobStats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  jobActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  actionBtnText: {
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
