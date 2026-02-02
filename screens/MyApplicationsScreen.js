// MyApplicationsScreen.js - My applications screen for job seekers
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

// Application Card Component
const ApplicationCard = ({ application, onPress, colors }) => {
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
        return 'Under Review';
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
        <View style={styles.applicationInfo}>
          <Text style={[styles.jobTitle, { color: colors.text }]} numberOfLines={2}>
            {application.jobTitle}
          </Text>
          <Text style={[styles.companyName, { color: colors.textSecondary }]}>
            {application.company}
          </Text>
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

      <View style={styles.applicationDetails}>
        <View style={styles.applicationDetailItem}>
          <MaterialIcons name="schedule" size={16} color={colors.textSecondary} />
          <Text style={[styles.applicationDetailText, { color: colors.textSecondary }]}>
            Applied {application.appliedDate}
          </Text>
        </View>
        {application.location && (
          <View style={styles.applicationDetailItem}>
            <MaterialIcons name="location-on" size={16} color={colors.textSecondary} />
            <Text style={[styles.applicationDetailText, { color: colors.textSecondary }]}>
              {application.location}
            </Text>
          </View>
        )}
      </View>

      {application.status === 'accepted' && (
        <View
          style={[
            styles.messageContainer,
            { backgroundColor: '#4CAF50' + '10' },
          ]}
        >
          <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
          <Text style={[styles.messageText, { color: '#4CAF50' }]}>
            Congratulations! You've been selected for this position.
          </Text>
        </View>
      )}

      {application.status === 'rejected' && (
        <View
          style={[
            styles.messageContainer,
            { backgroundColor: colors.error + '10' },
          ]}
        >
          <MaterialIcons name="cancel" size={20} color={colors.error} />
          <Text style={[styles.messageText, { color: colors.error }]}>
            Unfortunately, you were not selected for this position.
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default function MyApplicationsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'reviewed', 'accepted', 'rejected'

  // Mock data
  const [applications] = useState([
    {
      id: '1',
      jobTitle: 'Senior Software Engineer',
      company: 'Tech Corp',
      location: 'New York, NY',
      status: 'pending',
      appliedDate: '3 days ago',
    },
    {
      id: '2',
      jobTitle: 'Product Manager',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      status: 'reviewed',
      appliedDate: '1 week ago',
    },
    {
      id: '3',
      jobTitle: 'UX Designer',
      company: 'Design Studio',
      location: 'Remote',
      status: 'accepted',
      appliedDate: '2 weeks ago',
    },
    {
      id: '4',
      jobTitle: 'Frontend Developer',
      company: 'Web Agency',
      location: 'Los Angeles, CA',
      status: 'rejected',
      appliedDate: '1 week ago',
    },
  ]);

  const filteredApplications =
    filter === 'all'
      ? applications
      : applications.filter((app) => app.status === filter);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleApplicationPress = (application) => {
    navigation.navigate('MyApplicationDetails', { application });
  };

  const filterOptions = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'reviewed', label: 'Under Review' },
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
          My Applications
        </Text>
        <View style={styles.statsContainer}>
          <View
            style={[
              styles.statBadge,
              { backgroundColor: themeColors.primary + '20' },
            ]}
          >
            <Text style={[styles.statText, { color: themeColors.primary }]}>
              {applications.length}
            </Text>
          </View>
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
                styles.filterButton,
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
                  styles.filterButtonText,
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
        {filteredApplications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="description"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No applications found
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              {filter === 'all'
                ? 'You haven\'t applied to any jobs yet'
                : `No ${filter} applications`}
            </Text>
            {filter === 'all' && (
              <TouchableOpacity
                style={[styles.browseButton, { backgroundColor: themeColors.primary }]}
                onPress={() => navigation.navigate('Jobs')}
              >
                <Text style={[styles.browseButtonText, { color: themeColors.textInverse }]}>
                  Browse Jobs
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.applicationsContainer}>
            {filteredApplications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                onPress={() => handleApplicationPress(application)}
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
  applicationsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  applicationCard: {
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
  applicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  applicationInfo: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  applicationDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  applicationDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  applicationDetailText: {
    fontSize: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginTop: 8,
  },
  messageText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
});
