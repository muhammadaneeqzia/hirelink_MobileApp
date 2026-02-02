// ApplicationDetailsScreen.js - Screen to view application details
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function ApplicationDetailsScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { application } = route.params || {};

  // Mock application data - replace with actual data from route params
  const applicationData = application || {
    id: '1',
    applicantName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    jobTitle: 'Senior Software Engineer',
    experience: '5',
    status: 'pending',
    appliedDate: '2 days ago',
    hasResume: true,
    coverLetter: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Software Engineer position at your company. With over 5 years of experience in full-stack development, I am confident that I would be a valuable addition to your team.

Throughout my career, I have worked on various projects involving React, Node.js, and cloud technologies. I have a proven track record of delivering high-quality software solutions and collaborating effectively with cross-functional teams.

I am particularly drawn to this opportunity because of your company's innovative approach to technology and commitment to excellence. I am excited about the possibility of contributing to your team's success.

Thank you for considering my application. I look forward to the opportunity to discuss how my skills and experience align with your needs.

Best regards,
John Doe`,
    skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB', 'PostgreSQL'],
    education: 'Bachelor of Science in Computer Science - MIT (2018)',
    currentPosition: 'Senior Software Engineer at Tech Corp',
  };

  const handleViewProfile = () => {
    navigation.navigate('ApplicantProfile', { applicantId: applicationData.id });
  };

  const handleViewResume = () => {
    // TODO: Open resume file or PDF viewer
    Alert.alert(
      'Resume',
      'Resume will open in PDF viewer',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open',
          onPress: () => {
            // TODO: Implement resume viewing
            console.log('Opening resume...');
          },
        },
      ]
    );
  };

  const handleDownloadResume = () => {
    // TODO: Download resume
    Alert.alert('Download', 'Resume download started');
  };

  const handleContact = (type) => {
    if (type === 'email') {
      Linking.openURL(`mailto:${applicationData.email}`);
    } else if (type === 'phone') {
      Linking.openURL(`tel:${applicationData.phone}`);
    }
  };

  const handleStatusChange = (newStatus) => {
    Alert.alert(
      'Change Status',
      `Are you sure you want to mark this application as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            // TODO: Update application status
            Alert.alert('Success', `Application status updated to ${newStatus}`);
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return themeColors.accent;
      case 'reviewed':
        return themeColors.primary;
      case 'accepted':
        return '#4CAF50';
      case 'rejected':
        return themeColors.error;
      default:
        return themeColors.textTertiary;
    }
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
          Application Details
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Applicant Info Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.applicantHeader}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <Text style={[styles.avatarText, { color: themeColors.primary }]}>
                {applicationData.applicantName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.applicantInfo}>
              <Text style={[styles.applicantName, { color: themeColors.text }]}>
                {applicationData.applicantName}
              </Text>
              <Text style={[styles.jobTitle, { color: themeColors.textSecondary }]}>
                {applicationData.jobTitle}
              </Text>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(applicationData.status) + '20' },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(applicationData.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(applicationData.status) },
                    ]}
                  >
                    {applicationData.status.charAt(0).toUpperCase() +
                      applicationData.status.slice(1)}
                  </Text>
                </View>
                <View style={styles.dateInfo}>
                  <MaterialIcons
                    name="schedule"
                    size={14}
                    color={themeColors.textTertiary}
                  />
                  <Text style={[styles.dateInfoText, { color: themeColors.textTertiary }]}>
                    {applicationData.appliedDate}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.profileActions}>
            <TouchableOpacity
              style={[styles.viewProfileButton, { borderColor: themeColors.primary }]}
              onPress={handleViewProfile}
            >
              <View
                style={[
                  styles.profileButtonIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="person" size={20} color={themeColors.primary} />
              </View>
              <Text style={[styles.viewProfileText, { color: themeColors.primary }]}>
                View Full Profile
              </Text>
              <MaterialIcons name="arrow-forward" size={18} color={themeColors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Information */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <MaterialIcons name="contact-mail" size={24} color={themeColors.primary} />
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Contact Information
            </Text>
          </View>
          <View style={styles.contactRow}>
            <TouchableOpacity
              style={[
                styles.contactItem,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => handleContact('email')}
            >
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="email" size={20} color={themeColors.primary} />
              </View>
              <View style={styles.contactTextContainer}>
                <Text style={[styles.contactLabel, { color: themeColors.textTertiary }]}>
                  Email
                </Text>
                <Text style={[styles.contactText, { color: themeColors.text }]}>
                  {applicationData.email}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={themeColors.textTertiary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.contactItem,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => handleContact('phone')}
            >
              <View
                style={[
                  styles.contactIconContainer,
                  { backgroundColor: themeColors.accent + '20' },
                ]}
              >
                <MaterialIcons name="phone" size={20} color={themeColors.accent} />
              </View>
              <View style={styles.contactTextContainer}>
                <Text style={[styles.contactLabel, { color: themeColors.textTertiary }]}>
                  Phone
                </Text>
                <Text style={[styles.contactText, { color: themeColors.text }]}>
                  {applicationData.phone}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={themeColors.textTertiary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Resume Section */}
        {applicationData.hasResume && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="description" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Resume</Text>
            </View>
            <View style={styles.resumeInfo}>
              <MaterialIcons name="picture-as-pdf" size={32} color={themeColors.error} />
              <Text style={[styles.resumeInfoText, { color: themeColors.textSecondary }]}>
                Resume.pdf
              </Text>
            </View>
            <View style={styles.resumeActions}>
              <TouchableOpacity
                style={[styles.resumeButton, { backgroundColor: themeColors.primary }]}
                onPress={handleViewResume}
              >
                <MaterialIcons name="visibility" size={20} color={themeColors.textInverse} />
                <Text style={[styles.resumeButtonText, { color: themeColors.textInverse }]}>
                  View Resume
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.resumeButton,
                  {
                    backgroundColor: themeColors.background,
                    borderColor: themeColors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={handleDownloadResume}
              >
                <MaterialIcons name="download" size={20} color={themeColors.primary} />
                <Text style={[styles.resumeButtonText, { color: themeColors.primary }]}>
                  Download
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Skills */}
        {applicationData.skills && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="star" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Skills</Text>
            </View>
            <View style={styles.skillsContainer}>
              {applicationData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillTag,
                    { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={14}
                    color={themeColors.primary}
                  />
                  <Text style={[styles.skillText, { color: themeColors.primary }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Experience & Education */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <MaterialIcons name="work" size={24} color={themeColors.primary} />
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Experience & Education
            </Text>
          </View>
          {applicationData.currentPosition && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="work" size={20} color={themeColors.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Current Position
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.currentPosition}
                </Text>
              </View>
            </View>
          )}
          {applicationData.experience && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.accent + '20' },
                ]}
              >
                <MaterialIcons name="schedule" size={20} color={themeColors.accent} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Experience
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.experience} years of experience
                </Text>
              </View>
            </View>
          )}
          {applicationData.education && (
            <View
              style={[
                styles.infoItemCard,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <View
                style={[
                  styles.infoIconContainer,
                  { backgroundColor: themeColors.accentSecondary + '20' },
                ]}
              >
                <MaterialIcons name="school" size={20} color={themeColors.accentSecondary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: themeColors.textTertiary }]}>
                  Education
                </Text>
                <Text style={[styles.infoText, { color: themeColors.text }]}>
                  {applicationData.education}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Cover Letter */}
        {applicationData.coverLetter && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <MaterialIcons name="article" size={24} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                Cover Letter
              </Text>
            </View>
            <View
              style={[
                styles.coverLetterContainer,
                { backgroundColor: themeColors.background, borderColor: themeColors.border },
              ]}
            >
              <Text style={[styles.coverLetterText, { color: themeColors.textSecondary }]}>
                {applicationData.coverLetter}
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {/* Reviews Button */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: themeColors.accent,
                marginBottom: 12,
              },
            ]}
            onPress={() => {
              // TODO: Navigate to reviews screen or show reviews
              Alert.alert('Reviews', 'Reviews feature coming soon!');
            }}
          >
            <MaterialIcons name="rate-review" size={20} color={themeColors.textInverse} />
            <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
              View Reviews
            </Text>
          </TouchableOpacity>

          {applicationData.status === 'pending' && (
            <>
              <View style={styles.actionButtonRow}>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: themeColors.primary,
                      flex: 1,
                      marginRight: 8,
                    },
                  ]}
                  onPress={() => handleStatusChange('reviewed')}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={20}
                    color={themeColors.textInverse}
                  />
                  <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                    Mark as Reviewed
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: '#4CAF50',
                      flex: 1,
                      marginLeft: 8,
                    },
                  ]}
                  onPress={() => handleStatusChange('accepted')}
                >
                  <MaterialIcons name="done" size={20} color={themeColors.textInverse} />
                  <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                    Accept
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
          {applicationData.status === 'reviewed' && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  backgroundColor: '#4CAF50',
                },
              ]}
              onPress={() => handleStatusChange('accepted')}
            >
              <MaterialIcons name="done" size={20} color={themeColors.textInverse} />
              <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                Accept Application
              </Text>
            </TouchableOpacity>
          )}
          {applicationData.status !== 'rejected' && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  backgroundColor: themeColors.error,
                  marginTop: 12,
                },
              ]}
              onPress={() => handleStatusChange('rejected')}
            >
              <MaterialIcons name="close" size={20} color={themeColors.textInverse} />
              <Text style={[styles.actionButtonText, { color: themeColors.textInverse }]}>
                Reject Application
              </Text>
            </TouchableOpacity>
          )}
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
  card: {
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 16,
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
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateInfoText: {
    fontSize: 12,
  },
  profileActions: {
    marginTop: 8,
  },
  viewProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  profileButtonIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewProfileText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  contactRow: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactTextContainer: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  contactText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resumeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.02)',
    marginBottom: 16,
  },
  resumeInfoText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resumeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  resumeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  resumeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoItemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  coverLetterContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  coverLetterText: {
    fontSize: 16,
    lineHeight: 24,
  },
  actionButtons: {
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  actionButtonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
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
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
