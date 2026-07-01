// CompanyProfileViewScreen.js - View company profile from job details
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getUserProfile } from '../lib/users/users';
import { getPosts } from '../lib/users/posts';

const normalizeWebsiteUrl = (website) => {
  if (!website) {
    return null;
  }

  const trimmedWebsite = website.trim();
  if (!trimmedWebsite) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmedWebsite)) {
    return trimmedWebsite;
  }

  return `https://${trimmedWebsite}`;
};

export default function CompanyProfileViewScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const { companyId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [companyData, setCompanyData] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const loadCompanyProfile = useCallback(async () => {
    if (!companyId) {
      setCompanyData(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [profileResult, postsResult] = await Promise.all([
        getUserProfile(companyId),
        getPosts(companyId, 'job', null),
      ]);

      if (!profileResult.success || !profileResult.user) {
        showError(profileResult.error || 'Company profile not found');
        setCompanyData(null);
        return;
      }

      const profile = profileResult.user;
      const activeJobs = (postsResult.posts || []).filter(
        (post) => !post.status || post.status === 'active'
      );

      setCompanyData({
        id: profile.id,
        name: profile.full_name || 'Company',
        industry: profile.industry || 'Industry not specified',
        size: profile.company_size || null,
        location: profile.location || null,
        website: profile.website || null,
        founded: profile.founded || null,
        description: profile.about || 'No company description available yet.',
        logo: profile.profileImg_Url || null,
        coverImage: profile.bannerImg_Url || null,
        jobsPosted: activeJobs.length,
      });
    } catch (error) {
      console.error('Load company profile error:', error);
      showError('Failed to load company profile');
      setCompanyData(null);
    } finally {
      setLoading(false);
    }
  }, [companyId, showError]);

  useEffect(() => {
    loadCompanyProfile();
  }, [loadCompanyProfile]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCompanyProfile();
    });

    return unsubscribe;
  }, [navigation, loadCompanyProfile]);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };

  const handleViewJobs = () => {
    if (!companyData?.id) {
      return;
    }

    navigation.navigate('Root', {
      screen: 'Jobs',
      params: {
        companyId: companyData.id,
        companyName: companyData.name,
      },
    });
  };

  const handleWebsite = () => {
    const websiteUrl = normalizeWebsiteUrl(companyData?.website);
    if (!websiteUrl) {
      return;
    }

    Linking.openURL(websiteUrl).catch(() => {
      showError('Unable to open website');
    });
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
            Loading company profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!companyData) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <MaterialIcons name="business" size={64} color={themeColors.textTertiary} />
          <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
            Company profile not found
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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleFollow}>
          <MaterialIcons
            name={isFollowing ? 'notifications' : 'notifications-none'}
            size={24}
            color={isFollowing ? themeColors.primary : themeColors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.coverContainer}>
          {companyData.coverImage ? (
            <Image source={{ uri: companyData.coverImage }} style={styles.coverImage} />
          ) : (
            <View
              style={[
                styles.coverPlaceholder,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <MaterialIcons name="business" size={48} color={themeColors.primary} />
            </View>
          )}
        </View>

        <View style={styles.companyHeader}>
          <View style={styles.logoContainer}>
            {companyData.logo ? (
              <Image source={{ uri: companyData.logo }} style={styles.logo} />
            ) : (
              <View
                style={[
                  styles.logoPlaceholder,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <Text style={[styles.logoText, { color: themeColors.textInverse }]}>
                  {companyData.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.companyName, { color: themeColors.text }]}>
            {companyData.name}
          </Text>
          <Text style={[styles.companyIndustry, { color: themeColors.textSecondary }]}>
            {companyData.industry}
          </Text>

          <View style={styles.statsContainer}>
            {companyData.size ? (
              <View style={styles.statItem}>
                <MaterialIcons name="people" size={20} color={themeColors.textSecondary} />
                <Text style={[styles.statText, { color: themeColors.text }]}>
                  {companyData.size}
                </Text>
              </View>
            ) : null}
            <View style={styles.statItem}>
              <MaterialIcons name="work" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.statText, { color: themeColors.text }]}>
                {companyData.jobsPosted} {companyData.jobsPosted === 1 ? 'job' : 'jobs'}
              </Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: themeColors.primary }]}
              onPress={handleViewJobs}
            >
              <MaterialIcons name="work" size={18} color={themeColors.textInverse} />
              <Text style={[styles.primaryButtonText, { color: themeColors.textInverse }]}>
                View Jobs
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { borderColor: themeColors.primary },
              ]}
              onPress={handleFollow}
            >
              <MaterialIcons
                name={isFollowing ? 'check' : 'add'}
                size={18}
                color={themeColors.primary}
              />
              <Text style={[styles.secondaryButtonText, { color: themeColors.primary }]}>
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          {companyData.location ? (
            <View style={styles.detailRow}>
              <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.detailText, { color: themeColors.text }]}>
                {companyData.location}
              </Text>
            </View>
          ) : null}
          {companyData.founded ? (
            <View style={styles.detailRow}>
              <MaterialIcons name="calendar-today" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.detailText, { color: themeColors.text }]}>
                Founded {companyData.founded}
              </Text>
            </View>
          ) : null}
          {companyData.website ? (
            <TouchableOpacity style={styles.detailRow} onPress={handleWebsite}>
              <MaterialIcons name="language" size={20} color={themeColors.primary} />
              <Text style={[styles.detailText, { color: themeColors.primary }]}>
                {companyData.website}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>About</Text>
          <Text style={[styles.descriptionText, { color: themeColors.text }]}>
            {companyData.description}
          </Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  coverContainer: {
    height: 200,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    marginTop: -60,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  companyName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  companyIndustry: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  detailsCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
  },
});
