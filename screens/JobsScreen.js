// JobsScreen.js - Browse all jobs screen for job seekers
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getPosts } from '../lib/users/posts';
import { getUserApplications, checkApplicationExists, oneClickApplyWithStoredResume } from '../lib/users/applications';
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

// Job Card Component
const JobCard = ({ job, onPress, onSave, onApply, colors }) => {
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
        <TouchableOpacity onPress={onSave}>
          <MaterialIcons
            name={job.saved ? 'bookmark' : 'bookmark-border'}
            size={24}
            color={job.saved ? colors.primary : colors.textTertiary}
          />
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

      {job.skills && job.skills.length > 0 && (
        <View style={styles.skillsContainer}>
          {job.skills.slice(0, 3).map((skill, index) => (
            <View
              key={index}
              style={[
                styles.skillTag,
                { backgroundColor: colors.primary + '20' },
              ]}
            >
              <Text style={[styles.skillText, { color: colors.primary }]}>{skill}</Text>
            </View>
          ))}
          {job.skills.length > 3 && (
            <Text style={[styles.moreSkills, { color: colors.textTertiary }]}>
              +{job.skills.length - 3} more
            </Text>
          )}
        </View>
      )}

      <View style={styles.jobFooter}>
        <Text style={[styles.postedDate, { color: colors.textTertiary }]}>
          Posted {job.posted}
        </Text>
        <TouchableOpacity
          style={[
            styles.applyButton,
            {
              backgroundColor: job.hasApplied ? colors.textTertiary : colors.primary,
            },
          ]}
          onPress={(e) => {
            e.stopPropagation();
            if (onApply) {
              onApply();
            } else {
              onPress();
            }
          }}
        >
          <Text style={[styles.applyButtonText, { color: colors.textInverse }]}>
            {job.hasApplied ? 'Applied' : 'Apply Now'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function JobsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(route?.params?.searchQuery || '');
  const [filterCompanyId, setFilterCompanyId] = useState(route?.params?.companyId || null);
  const [filterCompanyName, setFilterCompanyName] = useState(route?.params?.companyName || '');
  const [filter, setFilter] = useState('all'); // 'all', 'full-time', 'part-time', 'remote'
  const [jobs, setJobs] = useState([]);
  const [userApplications, setUserApplications] = useState([]);

  const syncRouteFilters = () => {
    if (route?.params?.searchQuery) {
      setSearchQuery(route.params.searchQuery);
    }
    setFilterCompanyId(route?.params?.companyId || null);
    setFilterCompanyName(route?.params?.companyName || '');
  };

  // Load jobs on mount
  useEffect(() => {
    syncRouteFilters();
    loadJobs();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      syncRouteFilters();
      loadJobs();
    });
    return unsubscribe;
  }, [navigation, route?.params?.companyId, route?.params?.companyName, route?.params?.searchQuery]);

  // Reload when filter changes
  useEffect(() => {
    loadJobs();
  }, [filter]);

  // Reload when search query changes (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== undefined) {
        loadJobs();
      }
    }, 500); // Debounce search

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load user applications to check which jobs are already applied
  useEffect(() => {
    loadUserApplications();
  }, []);

  const loadUserApplications = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const result = await getUserApplications(userId);
      if (result.success && result.applications) {
        setUserApplications(result.applications);
      }
    } catch (error) {
      console.error('Load user applications error:', error);
    }
  };

  const loadJobs = async () => {
    try {
      setLoading(true);
      const activeCompanyId = route?.params?.companyId || filterCompanyId;
      const result = activeCompanyId
        ? await getPosts(activeCompanyId, 'job', null)
        : await getPosts(null, 'job', null);
      
      console.log('JobsScreen - getPosts result:', {
        success: result.success,
        postsCount: result.posts?.length || 0,
        error: result.error,
      });
      
      if (result.success && result.posts) {
        console.log('JobsScreen - All job posts:', result.posts.length);
        console.log('JobsScreen - Sample post:', result.posts[0]);
        
        // Filter only active jobs (status === 'active' or status is null/undefined which defaults to active)
        let activeJobs = result.posts.filter((post) => {
          // Include if status is 'active' or null/undefined (default is active)
          return !post.status || post.status === 'active';
        });
        
        console.log('JobsScreen - Active jobs after filter:', activeJobs.length);
        
        // Apply search filter
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          activeJobs = activeJobs.filter((post) => {
            const title = (post.job_title || post.title || '').toLowerCase();
            const company = (post.users?.full_name || '').toLowerCase();
            const location = (post.job_location || '').toLowerCase();
            const description = (post.job_description || '').toLowerCase();
            return title.includes(query) || company.includes(query) || location.includes(query) || description.includes(query);
          });
        }

        // Apply type filter
        if (filter === 'remote') {
          activeJobs = activeJobs.filter((post) => 
            (post.job_location || '').toLowerCase().includes('remote')
          );
        }

        // Map to job format and check if user has applied and saved
        const userId = await AsyncStorage.getItem('userId');
        const mappedJobs = await Promise.all(
          activeJobs.map(async (post) => {
            let hasApplied = false;
            let isSaved = false;
            
            if (userId) {
              try {
                // Check if applied
                const checkResult = await checkApplicationExists(userId, post.id);
                hasApplied = checkResult.success && checkResult.hasApplied;
                
                // Check if saved
                const savedResult = await checkJobSaved(userId, post.id);
                isSaved = savedResult.success && savedResult.isSaved;
              } catch (error) {
                console.error('Check application/saved error:', error);
              }
            }
            
            return {
              id: post.id,
              title: post.job_title || post.title || 'Job Title',
              company: post.users?.full_name || 'Company',
              location: post.job_location || 'Location not specified',
              salary: post.job_salary || 'Salary not specified',
              type: 'Full-time', // Default
              posted: formatTime(post.created_at),
              saved: isSaved,
              skills: post.job_requirements ? post.job_requirements.split(',').slice(0, 3) : [],
              hasApplied,
              post: post, // Keep full post data
            };
          })
        );

        console.log('JobsScreen - Mapped jobs:', mappedJobs.length);
        setJobs(mappedJobs);
      } else {
        console.error('JobsScreen - Failed to load jobs:', result.error);
        showError(result.error || 'Failed to load jobs');
        setJobs([]);
      }
    } catch (error) {
      console.error('Load jobs error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      showError('Failed to load jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadJobs();
    await loadUserApplications();
    setRefreshing(false);
  };

  const handleJobPress = (job) => {
    navigation.navigate('JobDetails', { jobId: job.id });
  };

  const handleSaveJob = async (jobId) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('Please login to save jobs');
        return;
      }

      const job = jobs.find(j => j.id === jobId);
      if (!job) return;

      if (job.saved) {
        // Unsave job
        const result = await unsaveJob(userId, jobId);
        if (result.success) {
          setJobs(jobs.map(j => 
            j.id === jobId ? { ...j, saved: false } : j
          ));
        } else {
          showError(result.error || 'Failed to unsave job');
        }
      } else {
        // Save job
        const result = await saveJob(userId, jobId);
        if (result.success) {
          setJobs(jobs.map(j => 
            j.id === jobId ? { ...j, saved: true } : j
          ));
        } else {
          showError(result.error || 'Failed to save job');
        }
      }
    } catch (error) {
      console.error('Save job error:', error);
      showError('Failed to save job');
    }
  };

  const handleApplyNow = async (job) => {
    if (job.hasApplied) {
      navigation.navigate('MyApplications');
      return;
    }

    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('Please login to apply');
        return;
      }

      const result = await oneClickApplyWithStoredResume(userId, job.id);
      if (result.success) {
        showSuccess('Application submitted with your saved resume');
        await loadJobs();
        return;
      }

      if (result.error?.includes('resume')) {
        navigation.navigate('ApplyJob', { jobId: job.id, job: job.post });
        return;
      }

      showError(result.error || 'Failed to apply');
    } catch (error) {
      console.error('One-click apply error:', error);
      showError('Failed to apply');
    }
  };

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'full-time', label: 'Full-time' },
    { key: 'part-time', label: 'Part-time' },
    { key: 'remote', label: 'Remote' },
  ];

  // Filter jobs (already filtered in loadJobs, but keep for client-side filtering if needed)
  const filteredJobs = jobs;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>Browse Jobs</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => {
            // TODO: Open advanced filters
          }}
        >
          <MaterialIcons name="tune" size={24} color={themeColors.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <MaterialIcons name="search" size={24} color={themeColors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: themeColors.text }]}
            placeholder="Search jobs, companies, skills..."
            placeholderTextColor={themeColors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => loadJobs()}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => {
              setSearchQuery('');
              loadJobs();
            }}>
              <MaterialIcons name="close" size={20} color={themeColors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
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
          {filterOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.filterTabButton,
                filter === option.key && {
                  backgroundColor: themeColors.primary,
                },
                filter !== option.key && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setFilter(option.key)}
            >
              <Text
                style={[
                  styles.filterTabButtonText,
                  {
                    color:
                      filter === option.key
                        ? themeColors.textInverse
                        : themeColors.text,
                  },
                ]}
              >
                {option.label}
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
              name="work-outline"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No jobs found
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              Try adjusting your search or filters
            </Text>
          </View>
        ) : (
            <View style={styles.jobsContainer}>
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onPress={() => handleJobPress(job)}
                  onSave={() => handleSaveJob(job.id)}
                  onApply={() => handleApplyNow(job)}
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
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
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
  filterTabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterTabButtonText: {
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
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  skillTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  moreSkills: {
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
  postedDate: {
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
