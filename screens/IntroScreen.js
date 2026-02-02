// IntroScreen.js - App intro screen with user purpose selection
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

// Corner Bubble Component
const CornerBubble = ({ corner, size, color }) => {
  const positions = {
    topLeft: { top: -size / 2, left: -size / 2 },
    topRight: { top: -size / 2, right: -size / 2 },
    bottomLeft: { bottom: -size / 2, left: -size / 2 },
    bottomRight: { bottom: -size / 2, right: -size / 2 },
  };

  return (
    <View
      style={[
        styles.bubble,
        {
          ...positions[corner],
          width: size,
          height: size,
          backgroundColor: color,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 10,
          elevation: 10,
        },
      ]}
    />
  );
};

// Purpose Card Component
const PurposeCard = ({ icon, title, description, onPress, colors, gradientColor }) => {
  return (
    <TouchableOpacity
      style={[
        styles.purposeCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: gradientColor + '20' },
        ]}
      >
        <MaterialIcons name={icon} size={48} color={gradientColor} />
      </View>
      <Text style={[styles.purposeTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.purposeDescription, { color: colors.textSecondary }]}>
        {description}
      </Text>
      <View style={[styles.arrowContainer, { backgroundColor: gradientColor + '15' }]}>
        <MaterialIcons name="arrow-forward" size={20} color={gradientColor} />
      </View>
    </TouchableOpacity>
  );
};

export default function IntroScreen({ navigation }) {
  const { themeColors } = useTheme();

  const handleFindJobs = () => {
    // Navigate to login screen with jobSeeker role
    navigation.replace('Login', { userType: 'jobSeeker' });
  };

  const handlePostJobs = () => {
    // Navigate to login screen with company role
    navigation.replace('Login', { userType: 'company' });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top', 'bottom']}
    >
      {/* Corner Bubbles */}
      <CornerBubble
        corner="topLeft"
        size={150}
        color={themeColors.primaryLight + '30'}
      />
      <CornerBubble
        corner="topRight"
        size={120}
        color={themeColors.accent + '30'}
      />
      <CornerBubble
        corner="bottomLeft"
        size={130}
        color={themeColors.accentSecondary + '30'}
      />
      <CornerBubble
        corner="bottomRight"
        size={140}
        color={themeColors.primary + '30'}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentContainer}>
          {/* Header Section */}
          <View style={styles.header}>
            <View
              style={[
                styles.logoContainer,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <MaterialIcons name="work" size={40} color={themeColors.primary} />
            </View>
            <Text style={[styles.appTitle, { color: themeColors.text }]}>
              Welcome to HireLink
            </Text>
            <Text style={[styles.appSubtitle, { color: themeColors.textSecondary }]}>
              Your trusted platform for connecting talent with opportunities
            </Text>
          </View>

          {/* App Details Section */}
          <View style={styles.detailsSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              What is HireLink?
            </Text>
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.accent}
                />
                <Text style={[styles.featureText, { color: themeColors.textSecondary }]}>
                  Connect job seekers with top employers
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.accent}
                />
                <Text style={[styles.featureText, { color: themeColors.textSecondary }]}>
                  Smart job matching based on skills
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.accent}
                />
                <Text style={[styles.featureText, { color: themeColors.textSecondary }]}>
                  Easy application and hiring process
                </Text>
              </View>
              <View style={styles.featureItem}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={themeColors.accent}
                />
                <Text style={[styles.featureText, { color: themeColors.textSecondary }]}>
                  Direct communication with employers
                </Text>
              </View>
            </View>
          </View>

          {/* Purpose Selection Section */}
          <View style={styles.purposeSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              What brings you here?
            </Text>
            <Text style={[styles.sectionSubtitle, { color: themeColors.textSecondary }]}>
              Choose your purpose to get started
            </Text>

            <View style={styles.purposeCardsContainer}>
              <PurposeCard
                icon="search"
                title="Find Jobs"
                description="Looking for your dream job? Browse thousands of opportunities and apply with ease."
                onPress={handleFindJobs}
                colors={themeColors}
                gradientColor={themeColors.primary}
              />

              <PurposeCard
                icon="business"
                title="Post Jobs"
                description="Hiring? Post your job openings and find the perfect candidates for your team."
                onPress={handlePostJobs}
                colors={themeColors}
                gradientColor={themeColors.accent}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
    borderRadius: 1000,
    zIndex: 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  contentContainer: {
    zIndex: 5,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  detailsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  purposeSection: {
    marginBottom: 20,
  },
  purposeCardsContainer: {
    gap: 16,
  },
  purposeCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  purposeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  purposeDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  arrowContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});


