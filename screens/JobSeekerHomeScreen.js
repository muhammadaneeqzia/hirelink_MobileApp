// JobSeekerHomeScreen.js - Home screen for job seekers
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function JobSeekerHomeScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data
  const recommendedJobs = [
    {
      id: '1',
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      location: 'New York, NY',
      salary: '$100k - $150k',
      type: 'Full-time',
      posted: '2 days ago',
    },
    {
      id: '2',
      title: 'Product Manager',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      salary: '$90k - $120k',
      type: 'Full-time',
      posted: '1 day ago',
    },
    {
      id: '3',
      title: 'UX Designer',
      company: 'Design Studio',
      location: 'Remote',
      salary: '$80k - $110k',
      type: 'Full-time',
      posted: '3 days ago',
    },
  ];

  const quickActions = [
    { icon: 'search', label: 'Search Jobs', action: () => navigation.navigate('Jobs') },
    { icon: 'bookmark', label: 'Saved Jobs', action: () => navigation.navigate('SavedJobs') },
    { icon: 'description', label: 'Applications', action: () => navigation.navigate('MyApplications') },
    { icon: 'person', label: 'Profile', action: () => navigation.navigate('Profile') },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: themeColors.textSecondary }]}>
            Hello, John 👋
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
          {/* <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: themeColors.backgroundSecondary }]}
          >
            <MaterialIcons name="notifications" size={24} color={themeColors.text} />
          </TouchableOpacity> */}
        </View>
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
          />
          <TouchableOpacity>
            <MaterialIcons name="tune" size={24} color={themeColors.primary} />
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

          {recommendedJobs.map((job) => (
            <TouchableOpacity
              key={job.id}
              style={[
                styles.jobCard,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <View style={styles.jobHeader}>
                <View style={styles.jobInfo}>
                  <Text style={[styles.jobTitle, { color: themeColors.text }]}>
                    {job.title}
                  </Text>
                  <Text style={[styles.companyName, { color: themeColors.textSecondary }]}>
                    {job.company}
                  </Text>
                </View>
                <TouchableOpacity>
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
          ))}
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
});
