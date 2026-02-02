// TermsConditionsScreen.js - Terms and Conditions screen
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

export default function TermsConditionsScreen({ navigation }) {
  const { themeColors } = useTheme();

  const termsContent = `
Last Updated: ${new Date().toLocaleDateString()}

1. ACCEPTANCE OF TERMS

By accessing and using HireLink, you accept and agree to be bound by the terms and provision of this agreement.

2. DESCRIPTION OF SERVICE

HireLink is a job search and recruitment platform that connects job seekers with employers. We provide:
- Job search and application tools
- Profile creation and management
- Communication between job seekers and employers
- Resume/CV storage and sharing

3. USER ACCOUNTS

3.1 Account Creation
- You must provide accurate and complete information
- You are responsible for maintaining the security of your account
- You must be at least 18 years old to use our service

3.2 Account Responsibilities
- You are responsible for all activities under your account
- You must notify us immediately of any unauthorized use
- You may not share your account credentials with others

4. USER CONDUCT

You agree not to:
- Post false, misleading, or fraudulent information
- Harass, abuse, or harm other users
- Violate any applicable laws or regulations
- Use the service for any illegal purpose
- Impersonate any person or entity
- Upload malicious code or viruses

5. JOB APPLICATIONS

5.1 Job Seekers
- You are responsible for the accuracy of your application materials
- We do not guarantee job placement
- Employers are solely responsible for hiring decisions

5.2 Employers
- You are responsible for the accuracy of job postings
- You must comply with all employment laws
- You agree to review applications in good faith

6. INTELLECTUAL PROPERTY

- All content on HireLink is protected by copyright and trademark laws
- You retain ownership of content you submit
- You grant us a license to use your content to provide our services

7. PAYMENT TERMS

- Some features may require payment
- All fees are non-refundable unless otherwise stated
- We reserve the right to change pricing with notice

8. TERMINATION

We may terminate or suspend your account if you:
- Violate these terms
- Engage in fraudulent activity
- Misuse the service

9. DISCLAIMER OF WARRANTIES

The service is provided "as is" without warranties of any kind. We do not guarantee:
- Uninterrupted or error-free service
- Accuracy of job listings
- Job placement or hiring outcomes

10. LIMITATION OF LIABILITY

To the maximum extent permitted by law, HireLink shall not be liable for any indirect, incidental, or consequential damages.

11. INDEMNIFICATION

You agree to indemnify and hold HireLink harmless from any claims arising from your use of the service.

12. MODIFICATIONS TO TERMS

We reserve the right to modify these terms at any time. Continued use constitutes acceptance of modified terms.

13. GOVERNING LAW

These terms shall be governed by and construed in accordance with applicable laws.

14. CONTACT INFORMATION

For questions about these terms, contact us at:
Email: legal@hirelink.com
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
          Terms & Conditions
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
            <MaterialIcons name="description" size={48} color={themeColors.primary} />
          </View>
          <Text style={[styles.title, { color: themeColors.text }]}>
            Terms and Conditions
          </Text>
          <Text style={[styles.content, { color: themeColors.text }]}>
            {termsContent}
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
