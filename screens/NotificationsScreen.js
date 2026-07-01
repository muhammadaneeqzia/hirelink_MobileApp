// NotificationsScreen.js - Screen to view all notifications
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
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  subscribeToNotifications,
} from '../lib/users/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Notification Item Component
const NotificationItem = ({ notification, colors, onPress, onDelete }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'application':
        return 'person-add';
      case 'application_status':
        return 'check-circle';
      case 'message':
        return 'message';
      case 'job_update':
        return 'work';
      case 'interview':
        return 'event';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'application':
        return colors.accent;
      case 'application_status':
        return '#4CAF50';
      case 'message':
        return colors.primary;
      case 'job_update':
        return colors.accentSecondary;
      case 'interview':
        return colors.primary;
      default:
        return colors.textTertiary;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.notificationItem,
        {
          backgroundColor: notification.is_read
            ? colors.background
            : colors.backgroundSecondary,
          borderColor: colors.border,
        },
        !notification.is_read && {
          borderLeftWidth: 4,
          borderLeftColor: getNotificationColor(notification.type),
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.notificationIcon,
          { backgroundColor: getNotificationColor(notification.type) + '20' },
        ]}
      >
        <MaterialIcons
          name={getNotificationIcon(notification.type)}
          size={24}
          color={getNotificationColor(notification.type)}
        />
      </View>
      <View style={styles.notificationContent}>
        <Text style={[styles.notificationTitle, { color: colors.text }]}>
          {notification.title}
        </Text>
        <Text style={[styles.notificationMessage, { color: colors.textSecondary }]}>
          {notification.message}
        </Text>
        <Text style={[styles.notificationTime, { color: colors.textTertiary }]}>
          {formatTime(notification.created_at)}
        </Text>
      </View>
      {!notification.is_read && (
        <View
          style={[
            styles.unreadBadge,
            { backgroundColor: getNotificationColor(notification.type) },
          ]}
        />
      )}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <MaterialIcons name="close" size={20} color={colors.textTertiary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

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

export default function NotificationsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'unread'

  // Load notifications on mount
  useEffect(() => {
    loadNotifications();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadNotifications();
    });
    return unsubscribe;
  }, [navigation]);

  // Reload when filter changes
  useEffect(() => {
    loadNotifications();
  }, [filter]);

  // Set up real-time notification subscription
  useEffect(() => {
    let unsubscribeNotification = null;

    const setupNotificationSubscription = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) return;

        unsubscribeNotification = subscribeToNotifications(userId, (newNotification) => {
          // Add new notification to the list
          setNotifications((prev) => [newNotification, ...prev]);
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

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const unreadOnly = filter === 'unread';
      const result = await getNotifications(userId, unreadOnly, null);

      if (result.success && result.notifications) {
        setNotifications(result.notifications);
      } else {
        showError(result.error || 'Failed to load notifications');
      }
    } catch (error) {
      console.error('Load notifications error:', error);
      showError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification) => {
    // Mark as read if unread
    if (!notification.is_read) {
      const result = await markNotificationAsRead(notification.id);
      if (result.success) {
        // Update local state
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, is_read: true } : n
          )
        );
      }
    }

    // Navigate based on notification type
    if (notification.type === 'application_status' || notification.type === 'interview') {
      navigation.navigate('MyApplications');
      return;
    }

    if (notification.related_type === 'application') {
      navigation.navigate('Applications');
    } else if (notification.related_type === 'post') {
      navigation.navigate('MyPosts');
    } else {
      navigation.navigate('Notifications');
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      const result = await deleteNotification(notificationId);
      if (result.success) {
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        showSuccess('Notification deleted');
      } else {
        showError(result.error || 'Failed to delete notification');
      }
    } catch (error) {
      console.error('Delete notification error:', error);
      showError('Failed to delete notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const result = await markAllNotificationsAsRead(userId);
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, is_read: true }))
        );
        showSuccess('All notifications marked as read');
      } else {
        showError(result.error || 'Failed to mark notifications as read');
      }
    } catch (error) {
      console.error('Mark all as read error:', error);
      showError('Failed to mark notifications as read');
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading notifications...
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
          Notifications
        </Text>
        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={handleMarkAllAsRead}
          >
            <Text style={[styles.markAllText, { color: themeColors.primary }]}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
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
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && {
                backgroundColor: themeColors.primary,
              },
              filter !== 'all' && {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
                borderWidth: 1,
              },
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color:
                    filter === 'all' ? themeColors.textInverse : themeColors.text,
                },
              ]}
            >
              All ({notifications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'unread' && {
                backgroundColor: themeColors.primary,
              },
              filter !== 'unread' && {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
                borderWidth: 1,
              },
            ]}
            onPress={() => setFilter('unread')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color:
                    filter === 'unread'
                      ? themeColors.textInverse
                      : themeColors.text,
                },
              ]}
            >
              Unread ({unreadCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="notifications-none"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No notifications
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              {filter === 'unread'
                ? 'You have no unread notifications'
                : 'You have no notifications yet'}
            </Text>
          </View>
        ) : (
          <View style={styles.notificationsContainer}>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                colors={themeColors}
                onPress={() => handleNotificationPress(notification)}
                onDelete={() => handleDeleteNotification(notification.id)}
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
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  markAllText: {
    fontSize: 14,
    fontWeight: '600',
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
  notificationsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    position: 'relative',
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
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationTime: {
    fontSize: 12,
  },
  unreadBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    top: 16,
    right: 40,
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
});
