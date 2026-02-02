// OnboardingScreen.js - Simple slider screen with onboarding content
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

// Slide data
const slides = [
  {
    id: 1,
    title: 'Connect & Discover',
    description: 'HireLink bridges the gap between job seekers and employers. Create detailed profiles and connect directly with opportunities.',
  },
  {
    id: 2,
    title: 'Smart Job Matching',
    description: 'Our intelligent system recommends perfect matches based on skills, location, and experience.',
  },
  {
    id: 3,
    title: 'Seamless Communication',
    description: 'Communicate through in-app chat, email, and social media for a transparent hiring process.',
  },
];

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

// Pagination Dots
const PaginationDots = ({ currentIndex, colors }) => {
  return (
    <View style={styles.paginationContainer}>
      {slides.map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: index === currentIndex ? colors.primary : colors.border,
              width: index === currentIndex ? 24 : 8,
            },
          ]}
        />
      ))}
    </View>
  );
};

export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);
  const { themeColors } = useTheme();

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: (currentIndex + 1) * width,
        animated: true,
      });
    } else {
      navigation.replace('Intro');
    }
  };

  const handleSkip = () => {
    navigation.replace('Intro');
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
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

      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={[styles.skipText, { color: themeColors.textSecondary }]}>
          Skip
        </Text>
      </TouchableOpacity>

      {/* Slider */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {slides.map((slide) => (
          <View key={slide.id} style={[styles.slide, { width }]}>
            <View style={styles.contentContainer}>
              <Text style={[styles.title, { color: themeColors.text }]}>
                {slide.title}
              </Text>
              <Text style={[styles.description, { color: themeColors.textSecondary }]}>
                {slide.description}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <PaginationDots currentIndex={currentIndex} colors={themeColors} />

      {/* Next Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.nextButton, { backgroundColor: themeColors.primary }]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={[styles.nextButtonText, { color: themeColors.textInverse }]}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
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
  skipButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 40,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  contentContainer: {
    alignItems: 'center',
    maxWidth: width - 60,
    zIndex: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 36,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    zIndex: 10,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  buttonContainer: {
    paddingHorizontal: 30,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    zIndex: 10,
  },
  nextButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
