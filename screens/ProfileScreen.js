// ProfileScreen.js - Complete profile screen with theme toggle
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { navigateToLoginAfterLogout } from '../lib/navigation/authNavigation';

// Profile Menu Item Component
const ProfileMenuItem = ({ icon, title, subtitle, onPress, rightComponent, colors }) => {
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
          <Text style={[styles.menuItemTitle, { color: colors.text }]}>
            {title}
          </Text>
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

export default function ProfileScreen({ navigation }) {
  const { theme, themeColors, toggleTheme } = useTheme();

  // Mock user data - replace with actual user data
  const userData = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8900',
    location: 'New York, USA',
    bio: 'Software Developer passionate about creating amazing apps',
    profileImage: null, // Add profile image URL here
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile', { userData });
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleNotifications = () => {
    // TODO: Navigate to notifications settings
    console.log('Notifications');
  };

  const handlePrivacy = () => {
    // TODO: Navigate to privacy settings
    console.log('Privacy');
  };

  const handleHelp = () => {
    // TODO: Navigate to help screen
    console.log('Help');
  };

  const handleAbout = () => {
    // TODO: Navigate to about screen
    console.log('About');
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
            const { signOutUser } = await import('../lib/users/users');
            const result = await signOutUser();
            if (result.success) {
              navigateToLoginAfterLogout(navigation);
            } else {
              Alert.alert('Error', result.error || 'Failed to logout');
            }
          },
        },
      ]
    );
  };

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
            Profile
          </Text>
        </View>

        {/* Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.profileImageContainer}>
            {userData.profileImage ? (
              <Image
                source={{ uri: userData.profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View
                style={[
                  styles.profileImagePlaceholder,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <Text style={[styles.profileImageText, { color: themeColors.textInverse }]}>
                  {userData.name.charAt(0).toUpperCase()}
                </Text>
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

          <Text style={[styles.profileName, { color: themeColors.text }]}>
            {userData.name}
          </Text>
          <Text style={[styles.profileEmail, { color: themeColors.textSecondary }]}>
            {userData.email}
          </Text>
          {userData.bio && (
            <Text style={[styles.profileBio, { color: themeColors.textSecondary }]}>
              {userData.bio}
            </Text>
          )}

          {/* Stats Section */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>12</Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Applications
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>5</Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Interviews
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: themeColors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themeColors.primary }]}>3</Text>
              <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                Offers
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
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* User Info Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Personal Information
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
                {userData.phone}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
            <View style={styles.infoRow}>
              <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>
                Location:
              </Text>
              <Text style={[styles.infoValue, { color: themeColors.text }]}>
                {userData.location}
              </Text>
            </View>
          </View>
        </View>

        {/* Menu Section */}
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

          <ProfileMenuItem
            icon="settings"
            title="Settings"
            subtitle="App preferences and options"
            onPress={handleSettings}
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
  },
  statDivider: {
    width: 1,
    height: '100%',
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
  profileImageText: {
    fontSize: 40,
    fontWeight: 'bold',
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
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 8,
  },
  profileBio: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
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
    minWidth: 80,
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
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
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

