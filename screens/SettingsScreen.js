// SettingsScreen.js - Settings screen for job seekers
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { navigateToLoginAfterLogout } from '../lib/navigation/authNavigation';

// Setting Item Component
const SettingItem = ({
  icon,
  title,
  subtitle,
  onPress,
  rightComponent,
  colors,
  showArrow = true,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.settingItem,
        {
          backgroundColor: colors.backgroundSecondary,
          borderBottomColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingLeft}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors.primary + '20' },
          ]}
        >
          <MaterialIcons name={icon} size={24} color={colors.primary} />
        </View>
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, { color: colors.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightComponent || (showArrow && (
        <MaterialIcons
          name="chevron-right"
          size={24}
          color={colors.textSecondary}
        />
      ))}
    </TouchableOpacity>
  );
};

export default function SettingsScreen({ navigation }) {
  const { theme, themeColors, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handlePrivacy = () => {
    navigation.navigate('PrivacyPolicy');
  };

  const handleSecurity = () => {
    navigation.navigate('Security');
  };

  const handleNotifications = () => {
    Alert.alert('Notifications', 'Notification preferences will be available here');
  };

  const handleLanguage = () => {
    Alert.alert('Language', 'Language selection will be available here');
  };

  const handleHelp = () => {
    Alert.alert('Help & Support', 'Help center will be available here');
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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement delete account logic
            Alert.alert('Account Deleted', 'Your account has been deleted');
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Settings
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Account
          </Text>
          <SettingItem
            icon="person"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={handleEditProfile}
            colors={themeColors}
          />
          <SettingItem
            icon="lock"
            title="Privacy & Security"
            subtitle="Manage your privacy settings"
            onPress={handlePrivacy}
            colors={themeColors}
          />
          <SettingItem
            icon="security"
            title="Security"
            subtitle="Change password and security options"
            onPress={handleSecurity}
            colors={themeColors}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Preferences
          </Text>
          
          {/* Theme Toggle */}
          <View
            style={[
              styles.settingItem,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderBottomColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.settingLeft}>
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
              <View style={styles.settingText}>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </Text>
                <Text style={[styles.settingSubtitle, { color: themeColors.textSecondary }]}>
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

          {/* Notifications Toggle */}
          <View
            style={[
              styles.settingItem,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderBottomColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="notifications" size={24} color={themeColors.primary} />
              </View>
              <View style={styles.settingText}>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>
                  Push Notifications
                </Text>
                <Text style={[styles.settingSubtitle, { color: themeColors.textSecondary }]}>
                  Receive push notifications
                </Text>
              </View>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{
                false: themeColors.border,
                true: themeColors.primary,
              }}
              thumbColor={themeColors.textInverse}
            />
          </View>

          {/* Email Notifications Toggle */}
          <View
            style={[
              styles.settingItem,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderBottomColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: themeColors.primary + '20' },
                ]}
              >
                <MaterialIcons name="email" size={24} color={themeColors.primary} />
              </View>
              <View style={styles.settingText}>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>
                  Email Notifications
                </Text>
                <Text style={[styles.settingSubtitle, { color: themeColors.textSecondary }]}>
                  Receive email updates
                </Text>
              </View>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={setEmailNotifications}
              trackColor={{
                false: themeColors.border,
                true: themeColors.primary,
              }}
              thumbColor={themeColors.textInverse}
            />
          </View>

          <SettingItem
            icon="language"
            title="Language"
            subtitle="English (US)"
            onPress={handleLanguage}
            colors={themeColors}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Support
          </Text>
          <SettingItem
            icon="help"
            title="Help & Support"
            subtitle="Get help with the app"
            onPress={handleHelp}
            colors={themeColors}
          />
          <SettingItem
            icon="info"
            title="About"
            subtitle="App version and information"
            onPress={handleAbout}
            colors={themeColors}
          />
          <SettingItem
            icon="description"
            title="Terms & Conditions"
            subtitle="Read our terms of service"
            onPress={() => navigation.navigate('TermsConditions')}
            colors={themeColors}
          />
          <SettingItem
            icon="privacy-tip"
            title="Privacy Policy"
            subtitle="Read our privacy policy"
            onPress={() => navigation.navigate('PrivacyPolicy')}
            colors={themeColors}
          />
        </View>

        {/* Account Actions Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Account Actions
          </Text>
          <TouchableOpacity
            style={[
              styles.logoutButton,
              { backgroundColor: themeColors.error + '20' },
            ]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <MaterialIcons name="logout" size={20} color={themeColors.error} />
            <Text style={[styles.logoutButtonText, { color: themeColors.error }]}>
              Logout
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.deleteButton,
              { backgroundColor: themeColors.error + '10' },
            ]}
            onPress={handleDeleteAccount}
            activeOpacity={0.8}
          >
            <MaterialIcons name="delete-outline" size={20} color={themeColors.error} />
            <Text style={[styles.deleteButtonText, { color: themeColors.error }]}>
              Delete Account
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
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
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 20,
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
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
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingSubtitle: {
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
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 20,
  },
});
