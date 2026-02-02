// AboutScreen.js - About app screen
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Constants from 'expo-constants';

export default function AboutScreen({ navigation }) {
  const { themeColors } = useTheme();

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  const handleContact = () => {
    Linking.openURL('mailto:support@hirelink.com');
  };

  const handleWebsite = () => {
    Linking.openURL('https://hirelink.com');
  };

  const handleSocialMedia = (platform) => {
    const urls = {
      twitter: 'https://twitter.com/hirelink',
      linkedin: 'https://linkedin.com/company/hirelink',
      facebook: 'https://facebook.com/hirelink',
    };
    if (urls[platform]) {
      Linking.openURL(urls[platform]);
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
          About
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Info */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <MaterialIcons name="info" size={64} color={themeColors.primary} />
          </View>
          <Text style={[styles.appName, { color: themeColors.text }]}>
            HireLink
          </Text>
          <Text style={[styles.tagline, { color: themeColors.textSecondary }]}>
            Your job search companion
          </Text>
          <Text style={[styles.version, { color: themeColors.textTertiary }]}>
            Version {appVersion}
          </Text>
        </View>

        {/* Description */}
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
            About HireLink
          </Text>
          <Text style={[styles.description, { color: themeColors.text }]}>
            HireLink is a modern job search and recruitment platform designed to connect talented job seekers with great employers. Our mission is to make the job search process easier, faster, and more effective for everyone.
          </Text>
          <Text style={[styles.description, { color: themeColors.text, marginTop: 16 }]}>
            Whether you're looking for your next career opportunity or searching for the perfect candidate, HireLink provides the tools and resources you need to succeed.
          </Text>
        </View>

        {/* Features */}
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
            Key Features
          </Text>
          <View style={styles.featureItem}>
            <MaterialIcons name="check-circle" size={20} color={themeColors.primary} />
            <Text style={[styles.featureText, { color: themeColors.text }]}>
              Advanced job search and filtering
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="check-circle" size={20} color={themeColors.primary} />
            <Text style={[styles.featureText, { color: themeColors.text }]}>
              Professional profile management
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="check-circle" size={20} color={themeColors.primary} />
            <Text style={[styles.featureText, { color: themeColors.text }]}>
              Resume/CV upload and sharing
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="check-circle" size={20} color={themeColors.primary} />
            <Text style={[styles.featureText, { color: themeColors.text }]}>
              Real-time application tracking
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="check-circle" size={20} color={themeColors.primary} />
            <Text style={[styles.featureText, { color: themeColors.text }]}>
              Direct communication with employers
            </Text>
          </View>
        </View>

        {/* Contact */}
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
            Contact Us
          </Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={handleContact}
            activeOpacity={0.8}
          >
            <MaterialIcons name="email" size={20} color={themeColors.primary} />
            <Text style={[styles.contactText, { color: themeColors.primary }]}>
              support@hirelink.com
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={handleWebsite}
            activeOpacity={0.8}
          >
            <MaterialIcons name="language" size={20} color={themeColors.primary} />
            <Text style={[styles.contactText, { color: themeColors.primary }]}>
              www.hirelink.com
            </Text>
          </TouchableOpacity>
        </View>

        {/* Social Media */}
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
            Follow Us
          </Text>
          <View style={styles.socialContainer}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialMedia('linkedin')}
              activeOpacity={0.8}
            >
              <MaterialIcons name="work" size={24} color={themeColors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialMedia('twitter')}
              activeOpacity={0.8}
            >
              <MaterialIcons name="alternate-email" size={24} color={themeColors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialMedia('facebook')}
              activeOpacity={0.8}
            >
              <MaterialIcons name="facebook" size={24} color={themeColors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Copyright */}
        <Text style={[styles.copyright, { color: themeColors.textTertiary }]}>
          © {new Date().getFullYear()} HireLink. All rights reserved.
        </Text>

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
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  version: {
    fontSize: 14,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'justify',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  contactText: {
    fontSize: 14,
    fontWeight: '500',
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 8,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  copyright: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  bottomSpacer: {
    height: 20,
  },
});
