// RecentActivityScreen.js - Screen to view all recent activity for companies
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getPosts } from '../lib/users/posts';
import { getCompanyApplications } from '../lib/users/applications';
import { getNotifications } from '../lib/users/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Activity Item Component
const ActivityItem = ({ activity, colors, onPress }) => {
  return (
    <TouchableOpacity
      style={[
        styles.activityItem,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.activityIcon,
          { backgroundColor: activity.color + '20' },
        ]}
      >
        <MaterialIcons name={activity.icon} size={24} color={activity.color} />
      </View>
      <View style={styles.activityContent}>
        <Text style={[styles.activityText, { color: colors.text }]}>
          {activity.text}
        </Text>
        <Text style={[styles.activityTime, { color: colors.textSecondary }]}>
          {activity.time}
        </Text>
      </View>
      {activity.action && (
        <MaterialIcons
          name="chevron-right"
          size={24}
          color={colors.textTertiary}
        />
      )}
    </TouchableOpacity>
  );
};

export default function RecentActivityScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState([]);

  // Load activities on mount
  useEffect(() => {
    loadActivities();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadActivities();
    });
    return unsubscribe;
  }, [navigation]);

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Recently';
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const loadActivities = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const allActivities = [];

      // Get recent posts
      const postsResult = await getPosts(userId, 'job', null);
      if (postsResult.success && postsResult.posts) {
        const postActivities = postsResult.posts.map((post) => ({
          id: `post-${post.id}`,
          type: 'post',
          text: `Your job post "${post.job_title || post.title || 'Untitled'}" got ${post.views || 0} views`,
          time: getTimeAgo(post.created_at),
          icon: 'visibility',
          color: themeColors.primary,
          action: 'view',
          data: post,
        }));
        allActivities.push(...postActivities);
      }

      // Get recent applications
      const applicationsResult = await getCompanyApplications(userId);
      if (applicationsResult.success && applicationsResult.applications) {
        const applicationActivities = applicationsResult.applications
          .slice(0, 10) // Limit to recent 10
          .map((app) => {
            const applicant = app.applicants || {};
            const jobPost = app.posts || {};
            return {
              id: `app-${app.id}`,
              type: 'application',
              text: `${applicant.full_name || 'A job seeker'} applied for ${jobPost.job_title || jobPost.title || 'your job'}`,
              time: getTimeAgo(app.created_at),
              icon: 'person-add',
              color: themeColors.accent,
              action: 'view',
              data: app,
            };
          });
        allActivities.push(...applicationActivities);
      }

      // Get recent notifications
      const notificationsResult = await getNotifications(userId, false, 20);
      if (notificationsResult.success && notificationsResult.notifications) {
        const notificationActivities = notificationsResult.notifications.map((notif) => ({
          id: `notif-${notif.id}`,
          type: 'notification',
          text: notif.message,
          time: getTimeAgo(notif.created_at),
          icon: notif.type === 'application' ? 'person-add' : 'notifications',
          color: themeColors.accentSecondary,
          action: 'view',
          data: notif,
        }));
        allActivities.push(...notificationActivities);
      }

      // Sort by time (most recent first)
      allActivities.sort((a, b) => {
        const timeA = a.data?.created_at || 0;
        const timeB = b.data?.created_at || 0;
        if (!timeA && !timeB) return 0;
        if (!timeA) return 1;
        if (!timeB) return -1;
        return new Date(timeB) - new Date(timeA);
      });

      setActivities(allActivities);
    } catch (error) {
      console.error('Load activities error:', error);
      showError('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const handleActivityPress = (activity) => {
    if (activity.type === 'application') {
      navigation.navigate('ApplicationDetails', { application: activity.data });
    } else if (activity.type === 'post') {
      navigation.navigate('JobDetails', { jobId: activity.data.id });
    } else if (activity.type === 'notification') {
      // Navigate based on notification type
      if (activity.data.related_type === 'application') {
        navigation.navigate('Applications');
      } else {
        navigation.navigate('Applications');
      }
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
            Loading activities...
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
          Recent Activity
        </Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {activities.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="history"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No recent activity
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              Your recent activities will appear here
            </Text>
          </View>
        ) : (
          <View style={styles.activitiesContainer}>
            {activities.map((activity) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                colors={themeColors}
                onPress={() => handleActivityPress(activity)}
              />
            ))}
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
    paddingTop: 20,
    paddingBottom: 16,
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
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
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
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  activitiesContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
  },
});
