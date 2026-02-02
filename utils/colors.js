// colors.js - Theme colors for HireLink app

export const colors = {
  light: {
    // Primary colors
    primary: '#6366F1', // Indigo
    primaryDark: '#4F46E5',
    primaryLight: '#818CF8',
    
    // Background colors
    background: '#FFFFFF',
    backgroundSecondary: '#F8F9FA',
    backgroundTertiary: '#F1F3F5',
    
    // Text colors
    text: '#1F2937',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textInverse: '#FFFFFF',
    
    // Accent colors
    accent: '#10B981', // Green
    accentSecondary: '#F59E0B', // Amber
    accentTertiary: '#EF4444', // Red
    
    // Border colors
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    
    // Status colors
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    // Splash screen specific
    splashBackground: '#6366F1',
    splashText: '#FFFFFF',
    bubbleColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  dark: {
    // Primary colors
    primary: '#818CF8', // Lighter Indigo for dark mode
    primaryDark: '#6366F1',
    primaryLight: '#A5B4FC',
    
    // Background colors
    background: '#111827',
    backgroundSecondary: '#1F2937',
    backgroundTertiary: '#374151',
    
    // Text colors
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    textTertiary: '#9CA3AF',
    textInverse: '#1F2937',
    
    // Accent colors
    accent: '#34D399', // Lighter Green
    accentSecondary: '#FBBF24', // Lighter Amber
    accentTertiary: '#F87171', // Lighter Red
    
    // Border colors
    border: '#374151',
    borderLight: '#4B5563',
    
    // Status colors
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',
    
    // Splash screen specific
    splashBackground: '#1F2937',
    splashText: '#FFFFFF',
    bubbleColor: 'rgba(255, 255, 255, 0.05)',
  },
};

// Default theme (can be changed based on user preference)
export const defaultTheme = 'light';

// Helper function to get current theme colors
export const getThemeColors = (theme = defaultTheme) => {
  return colors[theme] || colors.light;
};








