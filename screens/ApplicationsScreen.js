// ApplicationsScreen.js - Screen to view received applications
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
import { getCompanyApplications } from '../lib/users/applications';
import { markAllNotificationsAsRead } from '../lib/users/notifications';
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

// Application Card Component
const ApplicationCard = ({ application, onPress, colors }) => {
  const applicant = application.applicants || {};
  const jobPost = application.posts || {};
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return colors.accent;
      case 'reviewed':
        return colors.primary;
      case 'accepted':
        return '#4CAF50';
      case 'rejected':
        return colors.error;
      default:
        return colors.textTertiary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'reviewed':
        return 'Reviewed';
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.applicationCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.applicationHeader}>
        <View style={styles.applicantInfo}>
          <View
            style={[
              styles.avatarContainer,
              { backgroundColor: colors.primary + '20' },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {(applicant.full_name || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.applicantDetails}>
            <Text style={[styles.applicantName, { color: colors.text }]}>
              {applicant.full_name || 'Applicant'}
            </Text>
            <Text style={[styles.jobTitle, { color: colors.textSecondary }]}>
              {jobPost.job_title || jobPost.title || 'Job Post'}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(application.status) + '20' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(application.status) },
            ]}
          >
            {getStatusText(application.status)}
          </Text>
        </View>
      </View>

      <View style={styles.applicationBody}>
        {applicant.email && (
          <View style={styles.infoRow}>
            <MaterialIcons name="email" size={16} color={colors.textTertiary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {applicant.email}
            </Text>
          </View>
        )}
        {applicant.phone && (
          <View style={styles.infoRow}>
            <MaterialIcons name="phone" size={16} color={colors.textTertiary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {applicant.phone}
            </Text>
          </View>
        )}
        {application.experience && (
          <View style={styles.infoRow}>
            <MaterialIcons name="work" size={16} color={colors.textTertiary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {application.experience} years experience
            </Text>
          </View>
        )}
      </View>

      <View style={styles.applicationFooter}>
        <Text style={[styles.dateText, { color: colors.textTertiary }]}>
          Applied {formatTime(application.created_at)}
        </Text>
        {(application.resume_url || applicant.cv_Url) && (
          <View style={styles.resumeBadge}>
            <MaterialIcons name="description" size={14} color={colors.primary} />
            <Text style={[styles.resumeText, { color: colors.primary }]}>Resume</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default function ApplicationsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'reviewed', 'accepted', 'rejected'
  const [applications, setApplications] = useState([]);

  // Load applications on mount
  useEffect(() => {
    loadApplications();
    markNotificationsAsRead();
  }, []);

  // Mark notifications as read when viewing applications
  const markNotificationsAsRead = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      await markAllNotificationsAsRead(userId);
    } catch (error) {
      console.error('Mark notifications as read error:', error);
    }
  };

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadApplications();
    });
    return unsubscribe;
  }, [navigation]);

  // Reload when filter changes
  useEffect(() => {
    loadApplications();
  }, [filter]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const status = filter === 'all' ? null : filter;
      const result = await getCompanyApplications(userId, status);
      if (result.success && result.applications) {
        // Sort by created_at (newest first)
        const sortedApplications = result.applications.sort((a, b) => {
          return new Date(b.created_at) - new Date(a.created_at);
        });
        setApplications(sortedApplications);
      } else {
        showError(result.error || 'Failed to load applications');
      }
    } catch (error) {
      console.error('Load applications error:', error);
      showError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadApplications();
    setRefreshing(false);
  };

  const handleApplicationPress = (application) => {
    navigation.navigate('ApplicationDetails', { application });
  };

  const filterButtons = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'reviewed', label: 'Reviewed' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'rejected', label: 'Rejected' },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Applications
        </Text>
        <TouchableOpacity
          style={styles.headerFilterButton}
          onPress={() => {
            // Optional: Add filter modal or action
          }}
        >
          <MaterialIcons name="filter-list" size={24} color={themeColors.primary} />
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
            Loading applications...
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
          {applications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="assignment"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No applications found
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              {filter === 'all'
                ? 'You haven\'t received any applications yet'
                : `No ${filter} applications`}
            </Text>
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
                  {applications.length}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  {filter === 'all' ? 'Total' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </View>
            </View>

            <View style={styles.applicationsContainer}>
              {applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onPress={() => handleApplicationPress(application)}
                  colors={themeColors}
                />
              ))}
            </View>
          </>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
  },
  headerFilterButton: {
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
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statCard: {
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
  applicationsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  applicationCard: {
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
  applicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  applicantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  applicantDetails: {
    flex: 1,
  },
  applicantName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  applicationBody: {
    marginBottom: 12,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
  },
  applicationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  dateText: {
    fontSize: 12,
  },
  resumeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  resumeText: {
    fontSize: 12,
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
