// JobSeekerHomeScreen.js - Home screen for job seekers
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserProfile } from '../lib/users/users';
import { getPosts } from '../lib/users/posts';
import { getUserApplications } from '../lib/users/applications';
import { getSeekerInsights } from '../lib/users/insights';
import { getSavedJobsCount } from '../lib/users/savedJobs';
import { getUserSkills } from '../lib/users/skills';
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

export default function JobSeekerHomeScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState('');
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [stats, setStats] = useState({
    applications: 0,
    savedJobs: 0,
  });
  const [insights, setInsights] = useState({
    applicationsThisMonth: 0,
    profileViewsThisWeek: 0,
  });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      // Load user profile
      const profileResult = await getUserProfile(userId);
      if (profileResult.success && profileResult.user) {
        const firstName = profileResult.user.full_name?.split(' ')[0] || 'User';
        setUserName(firstName);
      }

      // Get user skills for recommendations
      const skillsResult = await getUserSkills(userId);
      const userSkills = skillsResult.success && skillsResult.skills 
        ? skillsResult.skills.map(s => s.skill_name.toLowerCase())
        : [];

      // Load all active jobs
      const jobsResult = await getPosts(null, 'job', 50); // Get more jobs for better matching
      if (jobsResult.success && jobsResult.posts) {
        // Filter only active jobs
        const activeJobs = jobsResult.posts.filter((post) => post.status === 'active');

        // Match jobs based on user skills
        const matchedJobs = activeJobs.map((post) => {
          let matchScore = 0;
          const jobRequirements = (post.job_requirements || '').toLowerCase();
          const jobDescription = (post.job_description || '').toLowerCase();
          const jobTitle = (post.job_title || post.title || '').toLowerCase();
          
          // Check how many user skills match with job requirements/description
          userSkills.forEach((skill) => {
            if (
              jobRequirements.includes(skill) ||
              jobDescription.includes(skill) ||
              jobTitle.includes(skill)
            ) {
              matchScore += 1;
            }
          });

          return {
            post,
            matchScore,
            id: post.id,
            title: post.job_title || post.title || 'Job Title',
            company: post.users?.full_name || 'Company',
            location: post.job_location || 'Location not specified',
            salary: post.job_salary || 'Salary not specified',
            type: 'Full-time', // Default, can be enhanced later
            posted: formatTime(post.created_at),
          };
        });

        // Sort by match score (highest first), then by date (newest first)
        matchedJobs.sort((a, b) => {
          if (b.matchScore !== a.matchScore) {
            return b.matchScore - a.matchScore;
          }
          return new Date(b.post.created_at) - new Date(a.post.created_at);
        });

        // If user has skills, show skill-matched jobs first, otherwise show recent jobs
        const recommendedJobsList = userSkills.length > 0 && matchedJobs[0]?.matchScore > 0
          ? matchedJobs.filter(job => job.matchScore > 0).slice(0, 5)
          : matchedJobs.slice(0, 5);

        setRecommendedJobs(recommendedJobsList);
      }

      // Load user applications count
      const applicationsResult = await getUserApplications(userId);
      if (applicationsResult.success && applicationsResult.applications) {
        setStats((prev) => ({
          ...prev,
          applications: applicationsResult.applications.length,
        }));
      }

      // Load saved jobs count
      const savedJobsResult = await getSavedJobsCount(userId);
      if (savedJobsResult.success) {
        setStats((prev) => ({
          ...prev,
          savedJobs: savedJobsResult.count,
        }));
      }

      const insightsResult = await getSeekerInsights(userId);
      if (insightsResult.success && insightsResult.insights) {
        setInsights(insightsResult.insights);
      }
    } catch (error) {
      console.error('Load data error:', error);
      showError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    navigation.navigate('Jobs', { searchQuery: searchQuery.trim() });
  };

  const quickActions = [
    { icon: 'search', label: 'Search Jobs', action: () => navigation.navigate('Jobs') },
    { icon: 'bookmark', label: 'Saved Jobs', action: () => navigation.navigate('SavedJobs'), count: stats.savedJobs },
    { icon: 'description', label: 'Applications', action: () => navigation.navigate('MyApplications'), count: stats.applications },
    { icon: 'person', label: 'Profile', action: () => navigation.navigate('Profile') },
  ];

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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: themeColors.textSecondary }]}>
            Hello, {userName || 'User'} 👋
          </Text>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>
            Find Your Dream Job
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: themeColors.backgroundSecondary }]}
            onPress={() => navigation.navigate('Settings')}
          >
            <MaterialIcons name="settings" size={24} color={themeColors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.insightsCard,
          {
            backgroundColor: themeColors.backgroundSecondary,
            borderColor: themeColors.border,
          },
        ]}
      >
        <Text style={[styles.insightsTitle, { color: themeColors.text }]}>
          Application Insights
        </Text>
        <Text style={[styles.insightsText, { color: themeColors.textSecondary }]}>
          You applied to {insights.applicationsThisMonth} jobs this month.
        </Text>
        <Text style={[styles.insightsText, { color: themeColors.textSecondary }]}>
          Your profile was viewed {insights.profileViewsThisWeek} times this week.
        </Text>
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
            placeholder="Search jobs, companies..."
            placeholderTextColor={themeColors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity onPress={handleSearch}>
            <MaterialIcons name="search" size={24} color={themeColors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.actionCard,
                  { backgroundColor: themeColors.backgroundSecondary },
                ]}
                onPress={action.action}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconContainer,
                    { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <MaterialIcons name={action.icon} size={24} color={themeColors.primary} />
                  {action.count !== undefined && action.count > 0 && (
                    <View
                      style={[
                        styles.actionBadge,
                        { backgroundColor: themeColors.error },
                      ]}
                    >
                      <Text style={[styles.actionBadgeText, { color: themeColors.textInverse }]}>
                        {action.count > 99 ? '99+' : action.count}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.actionLabel, { color: themeColors.text }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recommended Jobs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Recommended for You
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Jobs')}>
              <Text style={[styles.seeAll, { color: themeColors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {recommendedJobs.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons
                name="work-outline"
                size={48}
                color={themeColors.textTertiary}
              />
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No jobs available
              </Text>
              <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
                Check back later for new job opportunities
              </Text>
            </View>
          ) : (
            recommendedJobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={[
                  styles.jobCard,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: job.matchScore > 0 ? themeColors.primary : themeColors.border,
                    borderWidth: job.matchScore > 0 ? 2 : 1,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('JobDetails', { jobId: job.id })}
              >
                <View style={styles.jobHeader}>
                  <View style={styles.jobInfo}>
                    <View style={styles.jobTitleRow}>
                      <Text style={[styles.jobTitle, { color: themeColors.text }]}>
                        {job.title}
                      </Text>
                      {job.matchScore > 0 && (
                        <View
                          style={[
                            styles.matchBadge,
                            { backgroundColor: themeColors.primary + '20' },
                          ]}
                        >
                          <MaterialIcons
                            name="star"
                            size={14}
                            color={themeColors.primary}
                          />
                          <Text style={[styles.matchBadgeText, { color: themeColors.primary }]}>
                            Matches {job.matchScore} skill{job.matchScore > 1 ? 's' : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.companyName, { color: themeColors.textSecondary }]}>
                      {job.company}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      // TODO: Implement save job functionality
                    }}
                  >
                    <MaterialIcons
                      name="bookmark-border"
                      size={24}
                      color={themeColors.textTertiary}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.jobDetails}>
                  <View style={styles.jobDetailItem}>
                    <MaterialIcons name="location-on" size={16} color={themeColors.textSecondary} />
                    <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                      {job.location}
                    </Text>
                  </View>
                  <View style={styles.jobDetailItem}>
                    <MaterialIcons name="attach-money" size={16} color={themeColors.textSecondary} />
                    <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                      {job.salary}
                    </Text>
                  </View>
                  <View style={styles.jobDetailItem}>
                    <MaterialIcons name="schedule" size={16} color={themeColors.textSecondary} />
                    <Text style={[styles.jobDetailText, { color: themeColors.textSecondary }]}>
                      {job.type}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.postedDate, { color: themeColors.textTertiary }]}>
                  Posted {job.posted}
                </Text>
              </TouchableOpacity>
            ))
          )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightsCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  insightsText: {
    fontSize: 14,
    lineHeight: 20,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '47%',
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
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  jobCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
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
    marginBottom: 8,
  },
  jobDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDetailText: {
    fontSize: 12,
  },
  postedDate: {
    fontSize: 12,
    marginTop: 8,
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  actionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  jobTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  matchBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
