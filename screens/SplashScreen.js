// SplashScreen.js - Animated splash screen with bubble effects
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { checkSession } from '../lib/auth/session';

const { width, height } = Dimensions.get('window');

// Bubble component
const Bubble = ({ delay, size, x, y, color }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Floating animation
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -30,
            duration: 3000 + Math.random() * 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: Math.random() * 20 - 10,
            duration: 3000 + Math.random() * 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: 3000 + Math.random() * 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: 0,
            duration: 3000 + Math.random() * 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    // Fade in and scale animation
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0.6,
        duration: 1000,
        delay: delay,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        delay: delay,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    floatAnimation.start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: size,
          height: size,
          left: x,
          top: y,
          backgroundColor: color,
          opacity: opacity,
          transform: [
            { scale: scale },
            { translateY: translateY },
            { translateX: translateX },
          ],
        },
      ]}
    />
  );
};

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const { themeColors } = useTheme();

  useEffect(() => {
    // Main app name animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    // Check for existing session and navigate accordingly
    const checkAndNavigate = async () => {
      try {
        // Wait for minimum splash duration (2 seconds)
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        try {
          const sessionResult = await checkSession();
          
          // Always navigate, even if session check had issues
          // checkSession always returns success: true to prevent crashes
          if (sessionResult.success && sessionResult.isAuthenticated) {
            // User is logged in, navigate to Root (main app)
            navigation.replace('Root');
          } else {
            // No valid session, navigate to onboarding
            navigation.replace('Onboarding');
          }
        } catch (sessionError) {
          console.error('Session check error:', sessionError);
          // On error, navigate to onboarding - don't let errors block navigation
          try {
            navigation.replace('Onboarding');
          } catch (navError) {
            console.error('Navigation failed after session error:', navError);
            // Last resort - try again after a delay
            setTimeout(() => {
              try {
                navigation.replace('Onboarding');
              } catch (e) {
                console.error('Final navigation attempt failed:', e);
              }
            }, 500);
          }
        }
      } catch (error) {
        console.error('Navigation error:', error);
        // On any error, navigate to onboarding - ensure app doesn't hang
        try {
          navigation.replace('Onboarding');
        } catch (navError) {
          console.error('Navigation failed:', navError);
          // Last resort - try again after a delay
          setTimeout(() => {
            try {
              navigation.replace('Onboarding');
            } catch (e) {
              console.error('Final navigation attempt failed:', e);
            }
          }, 500);
        }
      }
    };

    checkAndNavigate();
  }, [navigation]);

  // Generate bubbles
  const bubbles = [];
  for (let i = 0; i < 15; i++) {
    bubbles.push({
      id: i,
      size: 30 + Math.random() * 60,
      x: Math.random() * width,
      y: Math.random() * height,
      delay: Math.random() * 1000,
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: themeColors.splashBackground }]}>
      {/* Bubbles */}
      {bubbles.map((bubble) => (
        <Bubble
          key={bubble.id}
          delay={bubble.delay}
          size={bubble.size}
          x={bubble.x}
          y={bubble.y}
          color={themeColors.bubbleColor}
        />
      ))}

      {/* App Name */}
      <Animated.View
        style={[
          styles.appNameContainer,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim },
            ],
          },
        ]}
      >
        <Text style={[styles.appName, { color: themeColors.splashText }]}>
          HireLink
        </Text>
        <View style={styles.underline} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  appNameContainer: {
    alignItems: 'center',
    zIndex: 10,
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  underline: {
    width: 120,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    marginTop: 10,
    borderRadius: 2,
  },
});

