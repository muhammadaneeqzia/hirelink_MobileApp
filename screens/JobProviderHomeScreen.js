// JobProviderHomeScreen.js - Home screen for job providers
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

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

export default function JobProviderHomeScreen({ navigation }) {
  const { themeColors } = useTheme();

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
              <Text style={[styles.providerName, { color: themeColors.text }]}>
                Job Provider
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.notificationButton,
                { backgroundColor: themeColors.backgroundSecondary },
              ]}
              onPress={() => console.log('Notifications')}
            >
              <MaterialIcons
                name="notifications"
                size={24}
                color={themeColors.text}
              />
              <View
                style={[
                  styles.notificationBadge,
                  { backgroundColor: themeColors.error },
                ]}
              >
                <Text style={[styles.badgeText, { color: themeColors.textInverse }]}>
                  5
                </Text>
              </View>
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
              value="18"
              colors={themeColors}
            />
            <StatCard
              icon="people"
              label="Applications"
              value="67"
              colors={themeColors}
            />
            <StatCard
              icon="visibility"
              label="Views"
              value="2.5K"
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
              description="Post job opportunities and updates"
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
            <TouchableOpacity onPress={() => console.log('View All')}>
              <Text style={[styles.viewAllText, { color: themeColors.primary }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={[
              styles.activityCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.activityItem}>
              <View
                style={[
                  styles.activityIcon,
                  { backgroundColor: themeColors.accent + '20' },
                ]}
              >
                <MaterialIcons
                  name="person-add"
                  size={20}
                  color={themeColors.accent}
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={[styles.activityText, { color: themeColors.text }]}>
                  New application received
                </Text>
                <Text
                  style={[styles.activityTime, { color: themeColors.textSecondary }]}
                >
                  1 hour ago
                </Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View
                style={[
                  styles.activityIcon,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="visibility" size={20} color={themeColors.primary} />
              </View>
              <View style={styles.activityContent}>
                <Text style={[styles.activityText, { color: themeColors.text }]}>
                  Your post got 42 views
                </Text>
                <Text
                  style={[styles.activityTime, { color: themeColors.textSecondary }]}
                >
                  3 hours ago
                </Text>
              </View>
            </View>
          </View>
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
  providerName: {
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
});
