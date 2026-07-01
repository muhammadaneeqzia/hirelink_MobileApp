// CompanyProfileScreen.js - Company profile screen with Indeed-style features
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserProfile, signOutUser } from '../lib/users/users';
import { getCompanyApplications } from '../lib/users/applications';
import { navigateToLoginAfterLogout } from '../lib/navigation/authNavigation';
import { getPosts } from '../lib/users/posts';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Profile Menu Item Component
const ProfileMenuItem = ({ icon, title, subtitle, onPress, rightComponent, badge, colors }) => {
  return (
    <TouchableOpacity
      style={[
        styles.menuItem,
        {
          backgroundColor: colors.backgroundSecondary,
          borderBottomColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemLeft}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors.primary + '20' },
          ]}
        >
          <MaterialIcons name={icon} size={24} color={colors.primary} />
        </View>
        <View style={styles.menuItemText}>
          <View style={styles.menuItemTitleRow}>
            <Text style={[styles.menuItemTitle, { color: colors.text }]}>
              {title}
            </Text>
            {badge && (
              <View style={[styles.badge, { backgroundColor: colors.error }]}>
                <Text style={[styles.badgeText, { color: colors.textInverse }]}>
                  {badge}
                </Text>
              </View>
            )}
          </View>
          {subtitle && (
            <Text style={[styles.menuItemSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightComponent || (
        <MaterialIcons
          name="chevron-right"
          size={24}
          color={colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );
};

export default function CompanyProfileScreen({ navigation }) {
  const { theme, themeColors, toggleTheme } = useTheme();
  const { showError, showSuccess } = useToast();
  const [loading, setLoading] = useState(true);

  // Company data from database
  const [companyData, setCompanyData] = useState({
    name: '',
    email: '',
    about: '',
    logo: null,
    bannerImage: null,
    phone: '',
    location: '',
    website: '',
    industry: '',
    size: '',
    founded: '',
  });
  const [stats, setStats] = useState({
    activeJobs: 0,
    applications: 0,
    profileViews: 0,
  });

  // Load user data on mount
  useEffect(() => {
    loadUserData();
  }, []);

  // Reload data when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const [profileResult, postsResult, applicationsResult] = await Promise.all([
        getUserProfile(userId),
        getPosts(userId, 'job', null),
        getCompanyApplications(userId),
      ]);

      if (profileResult.success && profileResult.user) {
        const companyDataObj = {
          name: profileResult.user.full_name || '',
          email: profileResult.user.email || '',
          about: profileResult.user.about || '',
          logo: profileResult.user.profileImg_Url,
          bannerImage: profileResult.user.bannerImg_Url,
          phone: profileResult.user.phone || '',
          location: profileResult.user.location || '',
          website: profileResult.user.website || '',
          industry: profileResult.user.industry || '',
          size: profileResult.user.company_size || '',
          founded: profileResult.user.founded || '',
        };
        setCompanyData(companyDataObj);

        if (postsResult.success && postsResult.posts) {
          const activeJobs = postsResult.posts.length;
          const totalApplications = applicationsResult.success && applicationsResult.applications
            ? applicationsResult.applications.length
            : 0;
          const totalViews = postsResult.posts.reduce((sum, post) => sum + (post.views || 0), 0);

          setStats({
            activeJobs,
            applications: totalApplications,
            profileViews: totalViews,
          });
        }
      } else {
        showError('Failed to load profile data');
      }
    } catch (error) {
      console.error('Load user data error:', error);
      showError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handleCompanySettings = () => {
    navigation.navigate('CompanySettings');
  };

  const handleMyPosts = () => {
    navigation.navigate('MyPosts');
  };

  const handleApplications = () => {
    navigation.navigate('Applications');
  };

  const handleManageJobs = () => {
    navigation.navigate('ManageJobs');
  };

  const handleSavedCandidates = () => {
    navigation.navigate('SavedCandidates');
  };

  const handleAnalytics = () => {
    navigation.navigate('CompanyAnalytics');
  };

  const handleTeamManagement = () => {
    navigation.navigate('TeamManagement');
  };

  const handleCompanyReviews = () => {
    navigation.navigate('CompanyReviews');
  };


  const handleNotifications = () => {
    // TODO: Navigate to notifications settings
    console.log('Notifications');
  };

  const handlePrivacy = () => {
    navigation.navigate('PrivacyPolicy');
  };

  const handleHelp = () => {
    // TODO: Navigate to help screen
    console.log('Help');
  };

  const handleAbout = () => {
    navigation.navigate('About');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            const result = await signOutUser();
            if (result.success) {
              showSuccess('Logged out successfully');
              navigateToLoginAfterLogout(navigation);
            } else {
              showError(result.error);
            }
          },
        },
      ]
    );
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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>
            Company Profile
          </Text>
        </View>

        {/* Company Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          {/* Banner Image */}
          {companyData.bannerImage && (
            <View style={styles.bannerContainer}>
              <Image
                source={{ uri: companyData.bannerImage }}
                style={styles.bannerImage}
              />
            </View>
          )}

          <View style={styles.profileImageContainer}>
            {companyData.logo ? (
              <Image
                source={{ uri: companyData.logo }}
                style={styles.profileImage}
              />
            ) : (
              <View
                style={[
                  styles.profileImagePlaceholder,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <MaterialIcons name="business" size={40} color={themeColors.textInverse} />
              </View>
            )}
            <TouchableOpacity
              style={[
                styles.editImageButton,
                { backgroundColor: themeColors.primary },
              ]}
              onPress={handleEditProfile}
            >
              <MaterialIcons name="camera-alt" size={16} color={themeColors.textInverse} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.companyName, { color: themeColors.text }]}>
            {companyData.name || 'Company Name'}
          </Text>
          <Text style={[styles.companyEmail, { color: themeColors.textSecondary }]}>
            {companyData.email}
          </Text>
          {companyData.about && (
            <Text style={[styles.companyDescription, { color: themeColors.textSecondary }]}>
              {companyData.about}
            </Text>
          )}

          {/* Company Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>
                {stats.activeJobs}
              </Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Active Jobs
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>
                {stats.applications}
              </Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Applications
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>
                {stats.profileViews >= 1000 ? `${(stats.profileViews / 1000).toFixed(1)}K` : stats.profileViews}
              </Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Profile Views
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: themeColors.primary }]}
            onPress={handleEditProfile}
            activeOpacity={0.8}
          >
            <MaterialIcons name="edit" size={18} color={themeColors.textInverse} />
            <Text style={[styles.editButtonText, { color: themeColors.textInverse }]}>
              Edit Company Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* Company Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Company Information
          </Text>
          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.infoRow}>
              <MaterialIcons name="phone" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                Phone:
              </Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {companyData.phone}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
            <View style={styles.infoRow}>
              <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                Location:
              </Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {companyData.location || 'Not specified'}
              </Text>
            </View>
            {companyData.website && (
              <>
                <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
                <View style={styles.infoRow}>
                  <MaterialIcons name="language" size={20} color={themeColors.textSecondary} />
                  <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                    Website:
                  </Text>
                  <Text style={[styles.infoValue, { color: themeColors.primary }]}>
                    {companyData.website}
                  </Text>
                </View>
              </>
            )}
            {companyData.industry && (
              <>
                <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
                <View style={styles.infoRow}>
                  <MaterialIcons name="work" size={20} color={themeColors.textSecondary} />
                  <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                    Industry:
                  </Text>
                  <Text style={[styles.infoValue, { color: themeColors.text }]}>
                    {companyData.industry}
                  </Text>
                </View>
              </>
            )}
            {companyData.size && (
              <>
                <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
                <View style={styles.infoRow}>
                  <MaterialIcons name="people" size={20} color={themeColors.textSecondary} />
                  <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                    Company Size:
                  </Text>
                  <Text style={[styles.infoValue, { color: themeColors.text }]}>
                    {companyData.size}
                  </Text>
                </View>
              </>
            )}
            {companyData.founded && (
              <>
                <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
                <View style={styles.infoRow}>
                  <MaterialIcons name="calendar-today" size={20} color={themeColors.textSecondary} />
                  <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                    Founded:
                  </Text>
                  <Text style={[styles.infoValue, { color: themeColors.text }]}>
                    {companyData.founded}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Job Management Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Job Management
          </Text>

          <ProfileMenuItem
            icon="post-add"
            title="My Posts"
            subtitle="View and manage your job postings"
            onPress={handleMyPosts}
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="assignment"
            title="Applications"
            subtitle="Review candidate applications"
            onPress={handleApplications}
            badge="12"
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="settings"
            title="Manage Jobs"
            subtitle="Edit and update job listings"
            onPress={handleManageJobs}
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="bookmark"
            title="Saved Candidates"
            subtitle="View your saved candidate profiles"
            onPress={handleSavedCandidates}
            colors={themeColors}
          />
        </View>

        {/* Analytics & Insights */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Analytics & Insights
          </Text>


          <ProfileMenuItem
            icon="people"
            title="Team Management"
            subtitle="Manage your hiring team"
            onPress={handleTeamManagement}
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="star"
            title="Company Reviews"
            subtitle="View and respond to company reviews"
            onPress={handleCompanyReviews}
            colors={themeColors}
          />
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Account Settings
          </Text>

          <ProfileMenuItem
            icon="settings"
            title="Company Settings"
            subtitle="Configure company preferences"
            onPress={handleCompanySettings}
            colors={themeColors}
          />
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Settings
          </Text>

          {/* Theme Toggle */}
          <View
            style={[
              styles.menuItem,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderBottomColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.menuItemLeft}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons
                  name={theme === 'dark' ? 'dark-mode' : 'light-mode'}
                  size={24}
                  color={themeColors.primary}
                />
              </View>
              <View style={styles.menuItemText}>
                <Text style={[styles.menuItemTitle, { color: themeColors.text }]}>
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </Text>
                <Text style={[styles.menuItemSubtitle, { color: themeColors.textSecondary }]}>
                  Switch to {theme === 'dark' ? 'light' : 'dark'} theme
                </Text>
              </View>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{
                false: themeColors.border,
                true: themeColors.primary,
              }}
              thumbColor={themeColors.textInverse}
            />
          </View>

          <ProfileMenuItem
            icon="notifications"
            title="Notifications"
            subtitle="Manage notification preferences"
            onPress={handleNotifications}
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="lock"
            title="Privacy & Security"
            subtitle="Manage your privacy settings"
            onPress={handlePrivacy}
            colors={themeColors}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Support
          </Text>

          <ProfileMenuItem
            icon="help"
            title="Help & Support"
            subtitle="Get help with the app"
            onPress={handleHelp}
            colors={themeColors}
          />

          <ProfileMenuItem
            icon="info"
            title="About"
            subtitle="App version and information"
            onPress={handleAbout}
            colors={themeColors}
          />
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: themeColors.error + '20' }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <MaterialIcons name="logout" size={20} color={themeColors.error} />
          <Text style={[styles.logoutButtonText, { color: themeColors.error }]}>
            Logout
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  bannerContainer: {
    width: '100%',
    height: 200,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  companyEmail: {
    fontSize: 14,
    marginBottom: 8,
  },
  companyDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginTop: 20,
    marginBottom: 20,
    paddingVertical: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  infoCard: {
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    minWidth: 100,
  },
  infoValue: {
    fontSize: 14,
    flex: 1,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 20,
  },
});
