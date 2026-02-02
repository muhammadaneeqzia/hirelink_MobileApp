// SecurityScreen.js - Security settings screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { resetPassword } from '../lib/users/users';
import { supabase } from '../utils/supabase';

export default function SecurityScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showSuccess, showError } = useToast();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError('Please fill in all fields');
      return;
    }

    if (newPassword.length < 6) {
      showError('New password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      showError('New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        showError('Failed to get user information');
        setLoading(false);
        return;
      }

      // Verify current password by attempting to sign in
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        showError('Current password is incorrect');
        setLoading(false);
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        showError(updateError.message);
        setLoading(false);
        return;
      }

      showSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Change password error:', error);
      showError('Failed to change password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !user.email) {
      showError('Unable to get your email address');
      return;
    }

    const result = await resetPassword(user.email);
    if (result.success) {
      showSuccess('Password reset email sent! Check your inbox.');
    } else {
      showError(result.error);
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
          Security
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Change Password Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Change Password
          </Text>

          {/* Current Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Current Password
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[
                  styles.passwordInput,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="Enter current password"
                placeholderTextColor={themeColors.textTertiary}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                <MaterialIcons
                  name={showCurrentPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={themeColors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* New Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              New Password
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[
                  styles.passwordInput,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="Enter new password"
                placeholderTextColor={themeColors.textTertiary}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                <MaterialIcons
                  name={showNewPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={themeColors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <Text style={[styles.hint, { color: themeColors.textTertiary }]}>
              Must be at least 6 characters
            </Text>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Confirm New Password
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[
                  styles.passwordInput,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="Confirm new password"
                placeholderTextColor={themeColors.textTertiary}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <MaterialIcons
                  name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={themeColors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: themeColors.primary },
              loading && styles.saveButtonDisabled,
            ]}
            onPress={handleChangePassword}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={themeColors.textInverse} />
            ) : (
              <>
                <MaterialIcons name="lock" size={20} color={themeColors.textInverse} />
                <Text style={[styles.saveButtonText, { color: themeColors.textInverse }]}>
                  Change Password
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Forgot Password Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Password Recovery
          </Text>
          <TouchableOpacity
            style={[
              styles.forgotPasswordButton,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
            onPress={handleForgotPassword}
            activeOpacity={0.8}
          >
            <MaterialIcons name="email" size={20} color={themeColors.primary} />
            <Text style={[styles.forgotPasswordText, { color: themeColors.primary }]}>
              Send Password Reset Email
            </Text>
          </TouchableOpacity>
          <Text style={[styles.hint, { color: themeColors.textTertiary, marginTop: 8 }]}>
            We'll send you a link to reset your password
          </Text>
        </View>

        {/* Security Tips */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Security Tips
          </Text>
          <View
            style={[
              styles.tipCard,
              { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border },
            ]}
          >
            <MaterialIcons name="security" size={20} color={themeColors.primary} />
            <Text style={[styles.tipText, { color: themeColors.text }]}>
              Use a strong, unique password that you don't use elsewhere
            </Text>
          </View>
          <View
            style={[
              styles.tipCard,
              { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border },
            ]}
          >
            <MaterialIcons name="security" size={20} color={themeColors.primary} />
            <Text style={[styles.tipText, { color: themeColors.text }]}>
              Never share your password with anyone
            </Text>
          </View>
          <View
            style={[
              styles.tipCard,
              { backgroundColor: themeColors.backgroundSecondary, borderColor: themeColors.border },
            ]}
          >
            <MaterialIcons name="security" size={20} color={themeColors.primary} />
            <Text style={[styles.tipText, { color: themeColors.text }]}>
              Change your password regularly for better security
            </Text>
          </View>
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
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  passwordInput: {
    flex: 1,
    height: 56,
    fontSize: 16,
  },
  eyeButton: {
    padding: 8,
  },
  hint: {
    fontSize: 12,
    marginTop: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  forgotPasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  forgotPasswordText: {
    fontSize: 16,
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 20,
  },
});
