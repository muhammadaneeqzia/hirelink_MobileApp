// CompanySettingsScreen.js - Company settings and preferences
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Setting Item Component
const SettingItem = ({
  icon,
  title,
  subtitle,
  onPress,
  rightComponent,
  colors,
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

export default function CompanySettingsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [autoApprove, setAutoApprove] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [applicationAlerts, setApplicationAlerts] = useState(true);

  const handleCompanyBranding = () => {
    Alert.alert('Company Branding', 'Customize your company branding');
  };

  const handleTeamManagement = () => {
    navigation.navigate('TeamManagement');
  };

  const handleIntegrations = () => {
    Alert.alert('Integrations', 'Manage third-party integrations');
  };

  const handleDataExport = () => {
    Alert.alert('Export Data', 'Export your company data');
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
          Company Settings
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hiring Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Hiring Preferences
          </Text>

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
                <MaterialIcons name="auto-awesome" size={24} color={themeColors.primary} />
              </View>
              <View style={styles.settingText}>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>
                  Auto-Approve Applications
                </Text>
                <Text style={[styles.settingSubtitle, { color: themeColors.textSecondary }]}>
                  Automatically approve applications that meet criteria
                </Text>
              </View>
            </View>
            <Switch
              value={autoApprove}
              onValueChange={setAutoApprove}
              trackColor={{
                false: themeColors.border,
                true: themeColors.primary,
              }}
              thumbColor={themeColors.textInverse}
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Notifications
          </Text>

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
                  Receive notifications via email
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
                  Receive push notifications on device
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
                <MaterialIcons name="assignment" size={24} color={themeColors.primary} />
              </View>
              <View style={styles.settingText}>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>
                  Application Alerts
                </Text>
                <Text style={[styles.settingSubtitle, { color: themeColors.textSecondary }]}>
                  Get notified when new applications arrive
                </Text>
              </View>
            </View>
            <Switch
              value={applicationAlerts}
              onValueChange={setApplicationAlerts}
              trackColor={{
                false: themeColors.border,
                true: themeColors.primary,
              }}
              thumbColor={themeColors.textInverse}
            />
          </View>
        </View>

        {/* Company Management */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Company Management
          </Text>

          <SettingItem
            icon="palette"
            title="Company Branding"
            subtitle="Customize logo, colors, and branding"
            onPress={handleCompanyBranding}
            colors={themeColors}
          />

          <SettingItem
            icon="people"
            title="Team Management"
            subtitle="Manage team members and permissions"
            onPress={handleTeamManagement}
            colors={themeColors}
          />

          <SettingItem
            icon="extension"
            title="Integrations"
            subtitle="Connect with other tools and services"
            onPress={handleIntegrations}
            colors={themeColors}
          />
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Data & Privacy
          </Text>

          <SettingItem
            icon="download"
            title="Export Data"
            subtitle="Download your company data"
            onPress={handleDataExport}
            colors={themeColors}
          />

          <SettingItem
            icon="delete"
            title="Delete Account"
            subtitle="Permanently delete company account"
            onPress={() => {
              Alert.alert(
                'Delete Account',
                'Are you sure you want to delete your company account? This action cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => console.log('Delete account'),
                  },
                ]
              );
            }}
            colors={themeColors}
          />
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
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    paddingHorizontal: 20,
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
});
