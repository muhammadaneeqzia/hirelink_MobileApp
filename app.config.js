// Try to load dotenv, but don't fail if .env doesn't exist (for EAS builds)
try {
  require('dotenv').config();
} catch (error) {
  // dotenv not available or .env file missing - this is OK for EAS builds
  console.warn('dotenv not available, using environment variables from EAS');
}

module.exports = {
  expo: {
    name: 'HireLink',
    slug: 'HireLink',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    // Disable new architecture for stability - can be enabled later if needed
    newArchEnabled: false,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    ios: {
      supportsTablet: true,
      infoPlist: {
        NSPhotoLibraryUsageDescription: 'This app needs access to your photo library to upload profile images and posts.',
        NSCameraUsageDescription: 'This app needs access to your camera to take photos for your profile and posts.',
      },
    },
    android: {
      package: 'com.aneeq547.hirelink',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      edgeToEdgeEnabled: true,
      permissions: [
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.CAMERA',
      ],
    },
    plugins: [
      'expo-font',
      [
        'expo-image-picker',
        {
          photosPermission: 'The app accesses your photos to let you share them.',
          cameraPermission: 'The app accesses your camera to let you take photos.',
        },
      ],
    ],
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      eas: {
        projectId: '33cab659-4aa2-4514-a079-3fe7482c176a',
      },
      // Use environment variables - will be set via EAS secrets for builds
      // Fallback to empty string to prevent undefined errors
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    },
  },
};
