// CompanyProfileViewScreen.js - View company profile from job details
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function CompanyProfileViewScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { companyId } = route.params || {};

  // Mock company data
  const companyData = {
    id: companyId || '1',
    name: 'Tech Corp',
    industry: 'Technology',
    size: '201-500 employees',
    location: 'New York, NY',
    website: 'https://www.techcorp.com',
    founded: '2015',
    description: `Tech Corp is a leading technology company specializing in innovative software solutions. We are committed to building products that make a difference in people's lives.

Our mission is to empower businesses and individuals through cutting-edge technology. We value innovation, collaboration, and excellence in everything we do.

We offer a dynamic work environment with opportunities for growth and professional development. Join us in shaping the future of technology.`,
    logo: null,
    coverImage: null,
    employees: '250+',
    jobsPosted: 12,
    rating: 4.5,
    reviews: 128,
  };

  const [isFollowing, setIsFollowing] = useState(false);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };

  const handleViewJobs = () => {
    navigation.navigate('Jobs', { companyId: companyData.id });
  };

  const handleWebsite = () => {
    if (companyData.website) {
      Linking.openURL(companyData.website);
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
        {/* Cover Image */}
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

        {/* Company Header */}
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
                  {companyData.name.charAt(0)}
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

          {/* Company Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <MaterialIcons name="people" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.statText, { color: themeColors.text }]}>
                {companyData.size}
              </Text>
            </View>
            <View style={styles.statItem}>
              <MaterialIcons name="work" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.statText, { color: themeColors.text }]}>
                {companyData.jobsPosted} jobs
              </Text>
            </View>
            <View style={styles.statItem}>
              <MaterialIcons name="star" size={20} color={themeColors.accent} />
              <Text style={[styles.statText, { color: themeColors.text }]}>
                {companyData.rating} ({companyData.reviews})
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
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

        {/* Company Details */}
        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.detailRow}>
            <MaterialIcons name="location-on" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              {companyData.location}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="calendar-today" size={20} color={themeColors.textSecondary} />
            <Text style={[styles.detailText, { color: themeColors.text }]}>
              Founded {companyData.founded}
            </Text>
          </View>
          {companyData.website && (
            <TouchableOpacity style={styles.detailRow} onPress={handleWebsite}>
              <MaterialIcons name="language" size={20} color={themeColors.primary} />
              <Text style={[styles.detailText, { color: themeColors.primary }]}>
                {companyData.website}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Description */}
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
  },
  companyIndustry: {
    fontSize: 16,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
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
