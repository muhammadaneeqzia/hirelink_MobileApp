// SavedCandidatesScreen.js - Screen to view saved candidates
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

// Candidate Card Component
const CandidateCard = ({ candidate, onPress, onRemove, colors }) => {
  return (
    <TouchableOpacity
      style={[
        styles.candidateCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.candidateHeader}>
        <View
          style={[
            styles.avatarContainer,
            { backgroundColor: colors.primary + '20' },
          ]}
        >
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {candidate.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.candidateInfo}>
          <Text style={[styles.candidateName, { color: colors.text }]}>
            {candidate.name}
          </Text>
          <Text style={[styles.candidateTitle, { color: colors.textSecondary }]}>
            {candidate.title}
          </Text>
          <View style={styles.candidateMeta}>
            <MaterialIcons name="location-on" size={14} color={colors.textTertiary} />
            <Text style={[styles.metaText, { color: colors.textTertiary }]}>
              {candidate.location}
            </Text>
            <Text style={[styles.metaText, { color: colors.textTertiary }]}> • </Text>
            <MaterialIcons name="work" size={14} color={colors.textTertiary} />
            <Text style={[styles.metaText, { color: colors.textTertiary }]}>
              {candidate.experience} years
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
        >
          <MaterialIcons name="bookmark" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {candidate.skills && candidate.skills.length > 0 && (
        <View style={styles.skillsContainer}>
          {candidate.skills.slice(0, 4).map((skill, index) => (
            <View
              key={index}
              style={[
                styles.skillTag,
                { backgroundColor: colors.primary + '20' },
              ]}
            >
              <Text style={[styles.skillText, { color: colors.primary }]}>
                {skill}
              </Text>
            </View>
          ))}
          {candidate.skills.length > 4 && (
            <Text style={[styles.moreSkills, { color: colors.textTertiary }]}>
              +{candidate.skills.length - 4} more
            </Text>
          )}
        </View>
      )}

      <View style={styles.candidateFooter}>
        <Text style={[styles.savedDate, { color: colors.textTertiary }]}>
          Saved {candidate.savedDate}
        </Text>
        <TouchableOpacity
          style={[styles.viewButton, { borderColor: colors.primary }]}
          onPress={onPress}
        >
          <Text style={[styles.viewButtonText, { color: colors.primary }]}>
            View Profile
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function SavedCandidatesScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Mock data - replace with actual data
  const [candidates] = useState([
    {
      id: '1',
      name: 'John Doe',
      title: 'Senior Software Engineer',
      location: 'New York, NY',
      experience: '5',
      skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB'],
      savedDate: '2 days ago',
    },
    {
      id: '2',
      name: 'Jane Smith',
      title: 'Product Manager',
      location: 'San Francisco, CA',
      experience: '7',
      skills: ['Product Strategy', 'Agile', 'Analytics', 'Leadership'],
      savedDate: '1 week ago',
    },
    {
      id: '3',
      name: 'Mike Johnson',
      title: 'Full Stack Developer',
      location: 'Remote',
      experience: '4',
      skills: ['JavaScript', 'Python', 'Django', 'React', 'PostgreSQL'],
      savedDate: '3 days ago',
    },
  ]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleCandidatePress = (candidate) => {
    navigation.navigate('ApplicantProfile', { applicantId: candidate.id });
  };

  const handleRemove = (candidate) => {
    // TODO: Remove from saved list
    console.log('Remove candidate:', candidate.id);
  };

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
          Saved Candidates
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {candidates.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="bookmark-border"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No saved candidates
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              Save candidate profiles to view them later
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
                  {candidates.length}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Saved Candidates
                </Text>
              </View>
            </View>

            <View style={styles.candidatesContainer}>
              {candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onPress={() => handleCandidatePress(candidate)}
                  onRemove={() => handleRemove(candidate)}
                  colors={themeColors}
                />
              ))}
            </View>
          </>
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
    paddingVertical: 16,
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
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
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
  candidatesContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  candidateCard: {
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
  candidateHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  candidateInfo: {
    flex: 1,
  },
  candidateName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  candidateTitle: {
    fontSize: 14,
    marginBottom: 4,
  },
  candidateMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  removeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
  candidateFooter: {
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
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
