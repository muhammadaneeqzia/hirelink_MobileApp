// JobsScreen.js - Browse all jobs screen for job seekers
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Job Card Component
const JobCard = ({ job, onPress, onSave, colors }) => {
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

export default function JobsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'full-time', 'part-time', 'remote'

  // Mock data
  const [jobs, setJobs] = useState([
    {
      id: '1',
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      location: 'New York, NY',
      salary: '$100k - $150k',
      type: 'Full-time',
      posted: '2 days ago',
      saved: false,
      skills: ['React', 'Node.js', 'TypeScript'],
    },
    {
      id: '2',
      title: 'Product Manager',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      salary: '$90k - $120k',
      type: 'Full-time',
      posted: '1 day ago',
      saved: true,
      skills: ['Product Strategy', 'Agile'],
    },
    {
      id: '3',
      title: 'UX Designer',
      company: 'Design Studio',
      location: 'Remote',
      salary: '$80k - $110k',
      type: 'Full-time',
      posted: '3 days ago',
      saved: false,
      skills: ['Figma', 'UI/UX', 'Prototyping'],
    },
    {
      id: '4',
      title: 'Frontend Developer',
      company: 'Web Agency',
      location: 'Los Angeles, CA',
      salary: '$85k - $115k',
      type: 'Full-time',
      posted: '4 days ago',
      saved: false,
      skills: ['React', 'JavaScript', 'CSS'],
    },
    {
      id: '5',
      title: 'Content Writer',
      company: 'Media Company',
      location: 'Remote',
      salary: '$40k - $60k',
      type: 'Part-time',
      posted: '5 days ago',
      saved: false,
      skills: ['Writing', 'SEO', 'Content Strategy'],
    },
  ]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleJobPress = (job) => {
    navigation.navigate('JobDetails', { job });
  };

  const handleSaveJob = (jobId) => {
    setJobs(jobs.map(job => 
      job.id === jobId 
        ? { ...job, saved: !job.saved }
        : job
    ));
  };

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'full-time', label: 'Full-time' },
    { key: 'part-time', label: 'Part-time' },
    { key: 'remote', label: 'Remote' },
  ];

  const filteredJobs =
    filter === 'all'
      ? jobs
      : jobs.filter((job) => {
          if (filter === 'full-time') return job.type === 'Full-time';
          if (filter === 'part-time') return job.type === 'Part-time';
          if (filter === 'remote') return job.location.toLowerCase().includes('remote');
          return true;
        });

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
          />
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
});
