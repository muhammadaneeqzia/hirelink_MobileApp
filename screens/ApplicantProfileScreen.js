// ApplicantProfileScreen.js - Screen to view applicant's full profile
import React from 'react';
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

export default function ApplicantProfileScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { applicantId } = route.params || {};

  // Mock applicant profile data - replace with actual data from API
  const profileData = {
    id: applicantId || '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    location: 'New York, NY',
    currentPosition: 'Senior Software Engineer',
    company: 'Tech Corp',
    experience: '5 years',
    bio: `Experienced software engineer with a passion for building scalable web applications. 
    Specialized in full-stack development using modern technologies. Always eager to learn 
    and contribute to innovative projects.`,
    skills: [
      'React',
      'Node.js',
      'TypeScript',
      'JavaScript',
      'AWS',
      'MongoDB',
      'PostgreSQL',
      'Docker',
      'Kubernetes',
      'GraphQL',
    ],
    education: [
      {
        degree: 'Bachelor of Science in Computer Science',
        institution: 'Massachusetts Institute of Technology (MIT)',
        year: '2018',
      },
    ],
    experience: [
      {
        title: 'Senior Software Engineer',
        company: 'Tech Corp',
        duration: '2020 - Present',
        description:
          'Leading development of microservices architecture. Mentoring junior developers and implementing best practices.',
      },
      {
        title: 'Software Engineer',
        company: 'StartupXYZ',
        duration: '2018 - 2020',
        description:
          'Developed and maintained React-based frontend applications. Collaborated with cross-functional teams.',
      },
    ],
    certifications: [
      { name: 'AWS Certified Solutions Architect', issuer: 'Amazon', year: '2021' },
      { name: 'Google Cloud Professional Developer', issuer: 'Google', year: '2020' },
    ],
    languages: ['English (Native)', 'Spanish (Conversational)'],
    availability: 'Available immediately',
  };

  const handleContact = (type) => {
    if (type === 'email') {
      Linking.openURL(`mailto:${profileData.email}`);
    } else if (type === 'phone') {
      Linking.openURL(`tel:${profileData.phone}`);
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
          Applicant Profile
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.profileHeader}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <Text style={[styles.avatarText, { color: themeColors.primary }]}>
                {profileData.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: themeColors.text }]}>
                {profileData.name}
              </Text>
              <Text style={[styles.profilePosition, { color: themeColors.textSecondary }]}>
                {profileData.currentPosition} at {profileData.company}
              </Text>
              <View style={styles.locationRow}>
                <MaterialIcons
                  name="location-on"
                  size={16}
                  color={themeColors.textTertiary}
                />
                <Text style={[styles.locationText, { color: themeColors.textTertiary }]}>
                  {profileData.location}
                </Text>
              </View>
            </View>
          </View>

          {/* Contact Buttons */}
          <View style={styles.contactButtons}>
            <TouchableOpacity
              style={[
                styles.contactButton,
                { backgroundColor: themeColors.primary },
              ]}
              onPress={() => handleContact('email')}
            >
              <MaterialIcons name="email" size={20} color={themeColors.textInverse} />
              <Text style={[styles.contactButtonText, { color: themeColors.textInverse }]}>
                Email
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.contactButton,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => handleContact('phone')}
            >
              <MaterialIcons name="phone" size={20} color={themeColors.primary} />
              <Text style={[styles.contactButtonText, { color: themeColors.primary }]}>
                Call
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bio */}
        {profileData.bio && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>About</Text>
            <Text style={[styles.bioText, { color: themeColors.textSecondary }]}>
              {profileData.bio}
            </Text>
          </View>
        )}

        {/* Skills */}
        {profileData.skills && profileData.skills.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Skills</Text>
            <View style={styles.skillsContainer}>
              {profileData.skills.map((skill, index) => (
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

        {/* Experience */}
        {profileData.experience && profileData.experience.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Work Experience
            </Text>
            {profileData.experience.map((exp, index) => (
              <View key={index} style={styles.experienceItem}>
                <View style={styles.experienceHeader}>
                  <View style={styles.experienceInfo}>
                    <Text style={[styles.experienceTitle, { color: themeColors.text }]}>
                      {exp.title}
                    </Text>
                    <Text style={[styles.experienceCompany, { color: themeColors.textSecondary }]}>
                      {exp.company}
                    </Text>
                    <Text style={[styles.experienceDuration, { color: themeColors.textTertiary }]}>
                      {exp.duration}
                    </Text>
                  </View>
                </View>
                {exp.description && (
                  <Text style={[styles.experienceDescription, { color: themeColors.textSecondary }]}>
                    {exp.description}
                  </Text>
                )}
                {index < profileData.experience.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
                )}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {profileData.education && profileData.education.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Education</Text>
            {profileData.education.map((edu, index) => (
              <View key={index} style={styles.educationItem}>
                <MaterialIcons name="school" size={24} color={themeColors.primary} />
                <View style={styles.educationInfo}>
                  <Text style={[styles.educationDegree, { color: themeColors.text }]}>
                    {edu.degree}
                  </Text>
                  <Text style={[styles.educationInstitution, { color: themeColors.textSecondary }]}>
                    {edu.institution}
                  </Text>
                  <Text style={[styles.educationYear, { color: themeColors.textTertiary }]}>
                    {edu.year}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Certifications */}
        {profileData.certifications && profileData.certifications.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Certifications
            </Text>
            {profileData.certifications.map((cert, index) => (
              <View key={index} style={styles.certificationItem}>
                <MaterialIcons name="verified" size={24} color={themeColors.accent} />
                <View style={styles.certificationInfo}>
                  <Text style={[styles.certificationName, { color: themeColors.text }]}>
                    {cert.name}
                  </Text>
                  <Text style={[styles.certificationDetails, { color: themeColors.textSecondary }]}>
                    {cert.issuer} • {cert.year}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Languages */}
        {profileData.languages && profileData.languages.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Languages</Text>
            {profileData.languages.map((lang, index) => (
              <View key={index} style={styles.languageItem}>
                <MaterialIcons name="language" size={20} color={themeColors.textTertiary} />
                <Text style={[styles.languageText, { color: themeColors.text }]}>{lang}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Availability */}
        {profileData.availability && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.availabilityRow}>
              <MaterialIcons name="schedule" size={20} color={themeColors.primary} />
              <Text style={[styles.availabilityText, { color: themeColors.text }]}>
                {profileData.availability}
              </Text>
            </View>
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profilePosition: {
    fontSize: 16,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  bioText: {
    fontSize: 16,
    lineHeight: 24,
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
    fontWeight: '600',
  },
  experienceItem: {
    marginBottom: 16,
  },
  experienceHeader: {
    marginBottom: 8,
  },
  experienceInfo: {
    flex: 1,
  },
  experienceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  experienceCompany: {
    fontSize: 16,
    marginBottom: 4,
  },
  experienceDuration: {
    fontSize: 14,
  },
  experienceDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  divider: {
    height: 1,
    marginTop: 16,
  },
  educationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  educationInfo: {
    flex: 1,
  },
  educationDegree: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  educationInstitution: {
    fontSize: 14,
    marginBottom: 4,
  },
  educationYear: {
    fontSize: 14,
  },
  certificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  certificationInfo: {
    flex: 1,
  },
  certificationName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  certificationDetails: {
    fontSize: 14,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  languageText: {
    fontSize: 16,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  availabilityText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
