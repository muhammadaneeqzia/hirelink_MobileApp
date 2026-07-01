// CompanyHomeScreen.js - Home screen for companies/employers
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserProfile } from '../lib/users/users';
import { getPosts } from '../lib/users/posts';
import { getCompanyApplications } from '../lib/users/applications';
import { getUnreadNotificationsCount, subscribeToUnreadCount } from '../lib/users/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// Stat Card Component
const StatCard = ({ icon, label, value, colors }) => {
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.statIconContainer,
          { backgroundColor: colors.primary + '20' },
        ]}
      >
        <MaterialIcons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
    </View>
  );
};

// Quick Action Card Component
const QuickActionCard = ({ icon, title, description, onPress, colors, gradientColor }) => {
  return (
    <TouchableOpacity
      style={[
        styles.actionCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.actionIconContainer,
          { backgroundColor: gradientColor + '20' },
        ]}
      >
        <MaterialIcons name={icon} size={28} color={gradientColor} />
      </View>
      <Text style={[styles.actionTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.actionDescription, { color: colors.textSecondary }]}>
        {description}
      </Text>
    </TouchableOpacity>
  );
};

export default function CompanyHomeScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [stats, setStats] = useState({
    activeJobs: 0,
    applications: 0,
    views: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);

  // Load notification count function
  const loadNotificationCount = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const result = await getUnreadNotificationsCount(userId);
      if (result && result.success) {
        setNotificationCount(result.count || 0);
      }
    } catch (error) {
      console.error('Load notification count error:', error);
    }
  };

  // Load data on mount
  useEffect(() => {
    loadData();
    loadNotificationCount();
  }, []);

  // Reload data when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
      loadNotificationCount();
    });
    return unsubscribe;
  }, [navigation]);

  // Set up real-time notification subscription
  useEffect(() => {
    let unsubscribeNotification = null;

    const setupNotificationSubscription = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) return;

        // Load initial count
        const result = await getUnreadNotificationsCount(userId);
        if (result && result.success) {
          setNotificationCount(result.count || 0);
        }

        // Subscribe to real-time updates
        unsubscribeNotification = subscribeToUnreadCount(userId, (count) => {
          setNotificationCount(count || 0);
        });
      } catch (error) {
        console.error('Setup notification subscription error:', error);
      }
    };

    setupNotificationSubscription();

    // Cleanup on unmount
    return () => {
      if (unsubscribeNotification) {
        unsubscribeNotification();
      }
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const [profileResult, postsResult, applicationsResult] = await Promise.all([
        getUserProfile(userId),
        getPosts(userId, 'job', null),
        getCompanyApplications(userId),
      ]);

      if (profileResult.success && profileResult.user) {
        setCompanyName(profileResult.user.full_name || 'Company');
      }

      if (postsResult.success && postsResult.posts) {
        const activeJobs = postsResult.posts.length;
        const totalApplications = applicationsResult.success && applicationsResult.applications
          ? applicationsResult.applications.length
          : 0;
        const totalViews = postsResult.posts.reduce((sum, post) => sum + (post.views || 0), 0);

        setStats({
          activeJobs,
          applications: totalApplications,
          views: totalViews,
        });

        // Get recent activity from posts (last 2 posts)
        const recentPosts = postsResult.posts
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 2)
          .map((post) => ({
            id: post.id,
            type: 'post',
            text: `Your post "${post.title}" got ${post.views || 0} views`,
            time: getTimeAgo(post.created_at),
            icon: 'visibility',
            color: themeColors.primary,
          }));

        // Add application activity if any
        if (totalApplications > 0) {
          recentPosts.unshift({
            id: 'app',
            type: 'application',
            text: `${totalApplications} application${totalApplications > 1 ? 's' : ''} received`,
            time: 'Recently',
            icon: 'person-add',
            color: themeColors.accent,
          });
        }

        setRecentActivity(recentPosts.slice(0, 2));
      }
    } catch (error) {
      console.error('Load data error:', error);
      showError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Recently';
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  };

  const formatNumber = (num) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const handleCreatePost = () => {
    navigation.navigate('Post');
  };

  const handleViewPosts = () => {
    navigation.navigate('MyPosts');
  };

  const handleViewApplications = () => {
    navigation.navigate('Applications');
  };

  const handleManageJobs = () => {
    navigation.navigate('ManageJobs');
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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={[styles.greeting, { color: themeColors.textSecondary }]}>
                Welcome back,
              </Text>
              <Text style={[styles.companyName, { color: themeColors.text }]}>
                {companyName || 'Company'}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.notificationButton,
                { backgroundColor: themeColors.backgroundSecondary },
              ]}
              onPress={() => navigation.navigate('Notifications')}
            >
              <MaterialIcons
                name="notifications"
                size={24}
                color={themeColors.text}
              />
              {notificationCount > 0 && (
                <View
                  style={[
                    styles.notificationBadge,
                    { backgroundColor: themeColors.error },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: themeColors.textInverse }]}>
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Create Post Button */}
        <TouchableOpacity
          style={[styles.createPostButton, { backgroundColor: themeColors.primary }]}
          onPress={handleCreatePost}
          activeOpacity={0.8}
        >
          <MaterialIcons name="add-circle" size={24} color={themeColors.textInverse} />
          <Text style={[styles.createPostText, { color: themeColors.textInverse }]}>
            Create New Post
          </Text>
        </TouchableOpacity>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Overview
          </Text>
          <View style={styles.statsRow}>
            <StatCard
              icon="work"
              label="Active Jobs"
              value={stats.activeJobs.toString()}
              colors={themeColors}
            />
            <StatCard
              icon="people"
              label="Applications"
              value={stats.applications.toString()}
              colors={themeColors}
            />
            <StatCard
              icon="visibility"
              label="Views"
              value={formatNumber(stats.views)}
              colors={themeColors}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Quick Actions
          </Text>
          <View style={styles.actionsGrid}>
            <QuickActionCard
              icon="post-add"
              title="Create Post"
              description="Share job openings or company updates"
              onPress={handleCreatePost}
              colors={themeColors}
              gradientColor={themeColors.primary}
            />
            <QuickActionCard
              icon="list"
              title="My Posts"
              description="View and manage your posts"
              onPress={handleViewPosts}
              colors={themeColors}
              gradientColor={themeColors.accent}
            />
            <QuickActionCard
              icon="assignment"
              title="Applications"
              description="Review candidate applications"
              onPress={handleViewApplications}
              colors={themeColors}
              gradientColor={themeColors.accentSecondary}
            />
            <QuickActionCard
              icon="settings"
              title="Manage Jobs"
              description="Edit and update job listings"
              onPress={handleManageJobs}
              colors={themeColors}
              gradientColor={themeColors.primary}
            />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Recent Activity
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('RecentActivity')}>
              <Text style={[styles.viewAllText, { color: themeColors.primary }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
          {recentActivity.length > 0 ? (
            <View
              style={[
                styles.activityCard,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                },
              ]}
            >
              {recentActivity.map((activity) => (
                <View key={activity.id} style={styles.activityItem}>
                  <View
                    style={[
                      styles.activityIcon,
                      { backgroundColor: activity.color + '20' },
                    ]}
                  >
                    <MaterialIcons name={activity.icon} size={20} color={activity.color} />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={[styles.activityText, { color: themeColors.text }]}>
                      {activity.text}
                    </Text>
                    <Text
                      style={[styles.activityTime, { color: themeColors.textSecondary }]}
                    >
                      {activity.time}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.activityCard,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                },
              ]}
            >
              <Text style={[styles.noActivityText, { color: themeColors.textSecondary }]}>
                No recent activity
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 20,
    zIndex: 5,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  createPostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 24,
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
  createPostText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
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
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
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
  actionsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 52) / 2,
    padding: 16,
    borderRadius: 12,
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
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  activitySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  activityCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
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
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  noActivityText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
