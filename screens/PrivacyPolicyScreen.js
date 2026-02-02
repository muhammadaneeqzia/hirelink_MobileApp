// PrivacyPolicyScreen.js - Privacy Policy screen
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function PrivacyPolicyScreen({ navigation }) {
  const { themeColors } = useTheme();

  const privacyContent = `
Last Updated: ${new Date().toLocaleDateString()}

1. INTRODUCTION

Welcome to HireLink. We are committed to protecting your privacy and ensuring you have a positive experience on our platform. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.

2. INFORMATION WE COLLECT

2.1 Personal Information
- Name, email address, phone number
- Profile pictures and banner images
- Resume/CV documents
- Skills and professional information
- Job preferences and application history

2.2 Usage Information
- Device information (model, OS version)
- App usage patterns and interactions
- Location data (if permitted)
- Log files and analytics data

2.3 Authentication Information
- Email and password (encrypted)
- Authentication tokens

3. HOW WE USE YOUR INFORMATION

We use the information we collect to:
- Provide and maintain our services
- Process job applications and match candidates with employers
- Send notifications about job opportunities
- Improve our app and user experience
- Communicate with you about your account
- Ensure security and prevent fraud
- Comply with legal obligations

4. DATA STORAGE AND SECURITY

- Your data is stored securely using industry-standard encryption
- We use Supabase for secure data storage and authentication
- Profile images and documents are stored in secure cloud storage
- We implement appropriate technical and organizational measures to protect your data

5. SHARING YOUR INFORMATION

We may share your information with:
- Employers when you apply for jobs (with your consent)
- Service providers who assist in operating our app
- Legal authorities when required by law
- We do not sell your personal information to third parties

6. YOUR RIGHTS

You have the right to:
- Access your personal data
- Update or correct your information
- Delete your account and data
- Opt-out of certain communications
- Request data portability

7. COOKIES AND TRACKING

We may use cookies and similar tracking technologies to track activity on our app and store certain information.

8. CHILDREN'S PRIVACY

Our service is not intended for users under the age of 18. We do not knowingly collect personal information from children.

9. CHANGES TO THIS POLICY

We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page.

10. CONTACT US

If you have questions about this Privacy Policy, please contact us at:
Email: privacy@hirelink.com
Address: [Your Company Address]
`;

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
          Privacy Policy
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.contentCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <MaterialIcons name="privacy-tip" size={48} color={themeColors.primary} />
          </View>
          <Text style={[styles.title, { color: themeColors.text }]}>
            Privacy Policy
          </Text>
          <Text style={[styles.content, { color: themeColors.text }]}>
            {privacyContent}
          </Text>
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
  contentCard: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  content: {
    fontSize: 14,
    lineHeight: 24,
    textAlign: 'justify',
  },
  bottomSpacer: {
    height: 20,
  },
});
