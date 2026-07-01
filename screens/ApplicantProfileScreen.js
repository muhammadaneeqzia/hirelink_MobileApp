// ApplicantProfileScreen.js - Screen to view applicant's full profile
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserProfile } from '../lib/users/users';
import { getUserSkills } from '../lib/users/skills';
import { getUserApplications } from '../lib/users/applications';
import { recordProfileView } from '../lib/users/insights';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ApplicantProfileScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const { applicantId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    accepted: 0,
    pending: 0,
    rejected: 0,
  });

  useEffect(() => {
    loadProfileData();
  }, [applicantId]);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      if (!applicantId) {
        console.error('❌ [ApplicantProfile] No applicantId provided');
        showError('Applicant ID not provided');
        setLoading(false);
        return;
      }

      console.log('🔍 [ApplicantProfile] Loading profile for applicantId:', applicantId);
      console.log('🔍 [ApplicantProfile] ApplicantId type:', typeof applicantId);
      console.log('🔍 [ApplicantProfile] ApplicantId length:', applicantId?.length);
      console.log('🔍 [ApplicantProfile] Route params:', route.params);

      // Validate applicant ID format (should be UUID - 36 characters with dashes)
      if (typeof applicantId !== 'string' || applicantId.length < 30) {
        console.error('❌ [ApplicantProfile] Invalid applicant ID format:', applicantId);
        showError('Invalid applicant ID format');
        setLoading(false);
        return;
      }

      // Get user profile
      const profileResult = await getUserProfile(applicantId);
      console.log('📊 [ApplicantProfile] Profile result:', {
        success: profileResult.success,
        hasUser: !!profileResult.user,
        error: profileResult.error,
        userId: profileResult.user?.id,
      });
      
      if (!profileResult.success) {
        const errorMsg = profileResult.error || 'Failed to load profile';
        console.error('❌ [ApplicantProfile] Profile load error:', errorMsg);
        console.error('❌ [ApplicantProfile] Full error details:', profileResult);
        showError(errorMsg);
        setLoading(false);
        return;
      }

      const viewerId = await AsyncStorage.getItem('userId');
      await recordProfileView(applicantId, viewerId);

      if (!profileResult.user) {
        console.error('❌ [ApplicantProfile] No user data returned');
        console.error('❌ [ApplicantProfile] Profile result:', profileResult);
        console.error('❌ [ApplicantProfile] Applicant ID used:', applicantId);
        
        // Show more helpful error message
        Alert.alert(
          'Profile Not Found',
          `The applicant profile with ID ${applicantId} was not found in the system. This may be due to:\n\n• The user account was deleted\n• Data inconsistency\n• Invalid applicant ID\n\nPlease contact support if this issue persists.`,
          [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]
        );
        setLoading(false);
        return;
      }

      const user = profileResult.user;

      // Get user skills
      const skillsResult = await getUserSkills(applicantId);
      const skills = skillsResult.success && skillsResult.skills 
        ? skillsResult.skills.map(s => s.skill_name)
        : [];

      // Get user applications for stats
      const applicationsResult = await getUserApplications(applicantId);
      let applicationsData = [];
      let applicationStats = {
        totalApplications: 0,
        accepted: 0,
        pending: 0,
        rejected: 0,
      };

      if (applicationsResult.success && applicationsResult.applications) {
        applicationsData = applicationsResult.applications.slice(0, 5); // Show recent 5
        applicationStats = {
          totalApplications: applicationsResult.applications.length,
          accepted: applicationsResult.applications.filter(a => a.status === 'accepted').length,
          pending: applicationsResult.applications.filter(a => a.status === 'pending').length,
          rejected: applicationsResult.applications.filter(a => a.status === 'rejected').length,
        };
      }

      setApplications(applicationsData);
      setStats(applicationStats);

      // Map database data to profile format
      const mappedData = {
        id: user.id,
        name: user.full_name || 'Applicant',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        currentPosition: '', // Not in database yet
        company: '', // Not in database yet
        experience: '', // Can be extracted from applications if needed
        bio: user.about || '',
        skills: skills,
        education: [], // Not in database yet
        experience: [], // Not in database yet
        certifications: [], // Not in database yet
        languages: [], // Not in database yet
        availability: 'Available', // Default
        profileImage: user.profileImg_Url,
        cvUrl: user.cv_Url,
        userType: user.user_type,
        website: user.website,
        industry: user.industry,
      };

      setProfileData(mappedData);
    } catch (error) {
      console.error('Load profile data error:', error);
      showError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // Fallback mock data
  const fallbackData = {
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
    if (!profileData) return;
    
    if (type === 'email') {
      if (profileData.email) {
        Linking.openURL(`mailto:${profileData.email}`);
      } else {
        showError('Email not available');
      }
    } else if (type === 'phone') {
      if (profileData.phone) {
        Linking.openURL(`tel:${profileData.phone}`);
      } else {
        showError('Phone number not available');
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profileData) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.emptyContainer}>
          <MaterialIcons name="person" size={64} color={themeColors.textTertiary} />
          <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
            Profile not found
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: themeColors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backButtonText, { color: themeColors.textInverse }]}>
              Go Back
            </Text>
          </TouchableOpacity>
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
              {profileData.profileImage ? (
                <Image
                  source={{ uri: profileData.profileImage }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={[styles.avatarText, { color: themeColors.primary }]}>
                  {(profileData.name || 'A').charAt(0).toUpperCase()}
                </Text>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: themeColors.text }]}>
                {profileData.name}
              </Text>
              {(profileData.currentPosition || profileData.company) && (
                <Text style={[styles.profilePosition, { color: themeColors.textSecondary }]}>
                  {profileData.currentPosition} {profileData.company ? `at ${profileData.company}` : ''}
                </Text>
              )}
              {profileData.location && (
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
              )}
            </View>
          </View>

          {/* Application Stats */}
          {stats.totalApplications > 0 && (
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: themeColors.primary }]}>
                  {stats.totalApplications}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Applications
                </Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {stats.accepted}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Accepted
                </Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: themeColors.accent }]}>
                  {stats.pending}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Pending
                </Text>
              </View>
            </View>
          )}

          {/* Contact Buttons */}
          <View style={styles.contactButtons}>
            {profileData.email && (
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
            )}
            {profileData.phone && (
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
            )}
            {profileData.website && (
              <TouchableOpacity
                style={[
                  styles.contactButton,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => Linking.openURL(profileData.website)}
              >
                <MaterialIcons name="language" size={20} color={themeColors.primary} />
                <Text style={[styles.contactButtonText, { color: themeColors.primary }]}>
                  Website
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Recent Applications */}
        {applications.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                Recent Applications
              </Text>
              <Text style={[styles.viewAllText, { color: themeColors.primary }]}>
                {stats.totalApplications} total
              </Text>
            </View>
            {applications.map((app, index) => {
              const post = app.posts || {};
              const getStatusColor = (status) => {
                switch (status) {
                  case 'accepted': return '#4CAF50';
                  case 'rejected': return themeColors.error;
                  case 'reviewed': return themeColors.primary;
                  default: return themeColors.accent;
                }
              };
              return (
                <TouchableOpacity
                  key={app.id}
                  style={[
                    styles.applicationItem,
                    index < applications.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: themeColors.border,
                      paddingBottom: 12,
                      marginBottom: 12,
                    },
                  ]}
                >
                  <View style={styles.applicationItemContent}>
                    <Text style={[styles.applicationJobTitle, { color: themeColors.text }]}>
                      {post.job_title || post.title || 'Job Title'}
                    </Text>
                    <Text style={[styles.applicationCompany, { color: themeColors.textSecondary }]}>
                      {post.users?.full_name || 'Company'}
                    </Text>
                    <View style={styles.applicationFooter}>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(app.status) + '20' },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            { backgroundColor: getStatusColor(app.status) },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(app.status) },
                          ]}
                        >
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </Text>
                      </View>
                      <Text style={[styles.applicationDate, { color: themeColors.textTertiary }]}>
                        {new Date(app.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Resume/CV */}
        {profileData.cvUrl && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Resume/CV</Text>
            <TouchableOpacity
              style={[styles.resumeButton, { backgroundColor: themeColors.primary }]}
              onPress={() => Linking.openURL(profileData.cvUrl)}
            >
              <MaterialIcons name="description" size={20} color={themeColors.textInverse} />
              <Text style={[styles.resumeButtonText, { color: themeColors.textInverse }]}>
                View Resume
              </Text>
            </TouchableOpacity>
          </View>
        )}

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
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 16,
    marginBottom: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  applicationItem: {
    marginBottom: 8,
  },
  applicationItemContent: {
    flex: 1,
  },
  applicationJobTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  applicationCompany: {
    fontSize: 14,
    marginBottom: 8,
  },
  applicationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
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
  applicationDate: {
    fontSize: 12,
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
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  resumeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
