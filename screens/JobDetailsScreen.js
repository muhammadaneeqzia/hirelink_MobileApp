// JobDetailsScreen.js - Complete job details screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function JobDetailsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { job } = route.params || {};

  // Mock job data if not provided
  const jobData = job || {
    id: '1',
    title: 'Senior Software Engineer',
    company: 'Tech Corp',
    location: 'New York, NY',
    salary: '$100k - $150k',
    type: 'Full-time',
    posted: '2 days ago',
    description: `We are looking for an experienced Senior Software Engineer to join our dynamic team. You will be responsible for designing, developing, and maintaining scalable web applications.

Responsibilities:
• Design and develop high-quality software solutions
• Collaborate with cross-functional teams
• Write clean, maintainable code
• Participate in code reviews
• Mentor junior developers

Requirements:
• 5+ years of experience in software development
• Strong proficiency in React, Node.js, and TypeScript
• Experience with cloud platforms (AWS preferred)
• Excellent problem-solving skills
• Strong communication skills

Benefits:
• Competitive salary and equity
• Health, dental, and vision insurance
• Flexible work hours
• Remote work options
• Professional development opportunities`,
    requirements: [
      '5+ years of experience in software development',
      'Strong proficiency in React, Node.js, and TypeScript',
      'Experience with cloud platforms (AWS preferred)',
      'Excellent problem-solving skills',
      'Strong communication skills',
    ],
    skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB'],
    benefits: [
      'Competitive salary and equity',
      'Health, dental, and vision insurance',
      'Flexible work hours',
      'Remote work options',
      'Professional development opportunities',
    ],
    companyId: '1',
  };

  const [isSaved, setIsSaved] = useState(jobData?.saved || false);

  const handleApply = () => {
    navigation.navigate('ApplyJob', { job: jobData });
  };

  const handleViewCompany = () => {
    navigation.navigate('CompanyProfileView', { companyId: jobData.companyId || '1' });
  };

  const handleSaveJob = () => {
    setIsSaved(!isSaved);
    // TODO: Save/unsave job to backend
    // For now, just update local state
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
        <TouchableOpacity onPress={handleSaveJob}>
          <MaterialIcons
            name={isSaved ? 'bookmark' : 'bookmark-border'}
            size={24}
            color={isSaved ? themeColors.primary : themeColors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Job Header */}
        <View style={styles.jobHeader}>
          <Text style={[styles.jobTitle, { color: themeColors.text }]}>
            {jobData.title}
          </Text>
          <TouchableOpacity
            style={styles.companyRow}
            onPress={handleViewCompany}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.companyLogo,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <Text style={[styles.companyLogoText, { color: themeColors.primary }]}>
                {jobData.company.charAt(0)}
              </Text>
            </View>
            <View style={styles.companyInfo}>
              <Text style={[styles.companyName, { color: themeColors.text }]}>
                {jobData.company}
              </Text>
              <Text style={[styles.viewCompanyText, { color: themeColors.primary }]}>
                View Company Profile →
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Job Details */}
        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.detailRow}>
            <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.location}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="attach-money" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.salary}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="schedule" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {jobData.type}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="access-time" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              Posted {jobData.posted}
            </Text>
          </View>
        </View>

        {/* Skills */}
        {jobData.skills && jobData.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Required Skills
            </Text>
            <View style={styles.skillsContainer}>
              {jobData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillTag,
                    { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <Text style={[styles.skillText, { color: themeColors.primary }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Job Description
          </Text>
          <Text style={[styles.descriptionText, { color: themeColors.text }]}>
            {jobData.description}
          </Text>
        </View>

        {/* Requirements */}
        {jobData.requirements && jobData.requirements.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Requirements
            </Text>
            {jobData.requirements.map((req, index) => (
              <View key={index} style={styles.listItem}>
                <View
                  style={[
                    styles.bullet,
                    { backgroundColor: themeColors.primary },
                  ]}
                />
                <Text style={[styles.listText, { color: themeColors.text }]}>
                  {req}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Benefits */}
        {jobData.benefits && jobData.benefits.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Benefits
            </Text>
            {jobData.benefits.map((benefit, index) => (
              <View key={index} style={styles.listItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.primary}
                />
                <Text style={[styles.listText, { color: themeColors.text }]}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Apply Button */}
      <View
        style={[
          styles.applyContainer,
          {
            backgroundColor: themeColors.background,
            borderTopColor: themeColors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.applyButton, { backgroundColor: themeColors.primary }]}
          onPress={handleApply}
          activeOpacity={0.8}
        >
          <MaterialIcons name="send" size={20} color={themeColors.textInverse} />
          <Text style={[styles.applyButtonText, { color: themeColors.textInverse }]}>
            Apply Now
          </Text>
        </TouchableOpacity>
      </View>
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
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  jobHeader: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  jobTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  companyLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyLogoText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  viewCompanyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  detailsCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  applyContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
