// SavedJobsScreen.js - Saved jobs screen for job seekers
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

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
  const [refreshing, setRefreshing] = useState(false);

  // Mock data
  const [savedJobs, setSavedJobs] = useState([
    {
      id: '1',
      title: 'Product Manager',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      salary: '$90k - $120k',
      type: 'Full-time',
      savedDate: '2 days ago',
    },
    {
      id: '2',
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      location: 'New York, NY',
      salary: '$100k - $150k',
      type: 'Full-time',
      savedDate: '1 week ago',
    },
  ]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleJobPress = (job) => {
    // TODO: Navigate to job details
    console.log('Job pressed:', job.id);
  };

  const handleRemove = (job) => {
    setSavedJobs(savedJobs.filter((j) => j.id !== job.id));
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
});
