// app.js
import React from 'react';
import { Text, View, Button, StyleSheet, AppState } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SplashScreen from './screens/SplashScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import IntroScreen from './screens/IntroScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import ProfileScreen from './screens/ProfileScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import CompanyDetailsScreen from './screens/CompanyDetailsScreen';
import JobSeekerDetailsScreen from './screens/JobSeekerDetailsScreen';
import CompanyHomeScreen from './screens/CompanyHomeScreen';
import JobProviderHomeScreen from './screens/JobProviderHomeScreen';
import PostScreen from './screens/PostScreen';
import MyPostsScreen from './screens/MyPostsScreen';
import ApplicationsScreen from './screens/ApplicationsScreen';
import ApplicationDetailsScreen from './screens/ApplicationDetailsScreen';
import ScheduleInterviewScreen from './screens/ScheduleInterviewScreen';
import ApplicantProfileScreen from './screens/ApplicantProfileScreen';
import ManageJobsScreen from './screens/ManageJobsScreen';
import CompanyProfileScreen from './screens/CompanyProfileScreen';
import SavedCandidatesScreen from './screens/SavedCandidatesScreen';
import CompanyAnalyticsScreen from './screens/CompanyAnalyticsScreen';
import CompanySettingsScreen from './screens/CompanySettingsScreen';
import TeamManagementScreen from './screens/TeamManagementScreen';
import CompanyReviewsScreen from './screens/CompanyReviewsScreen';
import RecentActivityScreen from './screens/RecentActivityScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import JobSeekerHomeScreen from './screens/JobSeekerHomeScreen';
import JobSeekerProfileScreen from './screens/JobSeekerProfileScreen';
import JobsScreen from './screens/JobsScreen';
import SavedJobsScreen from './screens/SavedJobsScreen';
import MyApplicationsScreen from './screens/MyApplicationsScreen';
import JobDetailsScreen from './screens/JobDetailsScreen';
import CompanyProfileViewScreen from './screens/CompanyProfileViewScreen';
import ApplyJobScreen from './screens/ApplyJobScreen';
import MyApplicationDetailsScreen from './screens/MyApplicationDetailsScreen';
import SettingsScreen from './screens/SettingsScreen';
import SecurityScreen from './screens/SecurityScreen';
import PrivacyPolicyScreen from './screens/PrivacyPolicyScreen';
import TermsConditionsScreen from './screens/TermsConditionsScreen';
import AboutScreen from './screens/AboutScreen';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';

// Improve native performance for screens
enableScreens();

// Simple placeholder screens
function HomeScreen({ navigation }) {
  const { themeColors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Text style={[styles.title, { color: themeColors.text }]}>Home Screen</Text>
      <Button 
        title="Go to Details" 
        onPress={() => navigation.navigate('Details')}
        color={themeColors.primary}
      />
    </View>
  );
}


// Bottom Tabs
const Tab = createBottomTabNavigator();

// Company Tabs Navigator
function CompanyTabs() {
  const { themeColors } = useTheme();
  return (
    <Tab.Navigator
      initialRouteName="MyPosts" // Start at Post Job screen for companies
      screenOptions={{
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textSecondary,
        tabBarStyle: {
          backgroundColor: themeColors.background,
          borderTopColor: themeColors.border,
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={CompanyHomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Applications"
        component={ApplicationsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="description" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MyPosts"
        component={MyPostsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="post-add" size={size} color={color} />
          ),
          tabBarLabel: 'My Posts',
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={CompanyAnalyticsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="analytics" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={CompanyProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// Job Seeker Tabs Navigator
function JobSeekerTabs() {
  const { themeColors } = useTheme();
  return (
    <Tab.Navigator
      initialRouteName="Jobs" // Start at Find Job screen for job seekers
      screenOptions={{
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textSecondary,
        tabBarStyle: {
          backgroundColor: themeColors.background,
          borderTopColor: themeColors.border,
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={JobSeekerHomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="work" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SavedJobs"
        component={SavedJobsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="bookmark" size={size} color={color} />
          ),
          tabBarLabel: 'Saved',
        }}
      />
      <Tab.Screen
        name="MyApplications"
        component={MyApplicationsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="description" size={size} color={color} />
          ),
          tabBarLabel: 'Applications',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={JobSeekerProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// Root Navigator - Conditionally shows Company or Job Seeker tabs
function MyTabs() {
  const [userType, setUserType] = React.useState(null); // null while loading
  const [loading, setLoading] = React.useState(true);
  const navigation = useNavigation();
  
  // Function to load user type from database
  const loadUserType = React.useCallback(async () => {
    try {
      // First try to get from AsyncStorage (faster)
      const storedUserType = await AsyncStorage.getItem('userType');
      
      if (storedUserType) {
        setUserType(storedUserType);
        setLoading(false);
        
        // Also verify from database in background
        const { getCurrentUser } = await import('./lib/users/users');
        const result = await getCurrentUser();
        
        if (result.success && result.user) {
          const dbUserType = result.user.userType || 'jobSeeker';
          
          if (dbUserType !== storedUserType) {
            // Update if different
            await AsyncStorage.setItem('userType', dbUserType);
            setUserType(dbUserType);
          }
        }
      } else {
        // If not in storage, fetch from database
        const { getCurrentUser } = await import('./lib/users/users');
        const result = await getCurrentUser();
        
        if (result.success && result.user) {
          const dbUserType = result.user.userType || 'jobSeeker';
          await AsyncStorage.setItem('userType', dbUserType);
          setUserType(dbUserType);
        } else {
          // Default to jobSeeker if no user found
          setUserType('jobSeeker');
        }
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading user type:', error);
      // Default to jobSeeker on error
      setUserType('jobSeeker');
      setLoading(false);
    }
  }, []);
  
  // Check user type on mount
  React.useEffect(() => {
    loadUserType();
  }, [loadUserType]);
  
  // Reload userType when screen comes into focus (e.g., after login)
  React.useEffect(() => {
    if (!navigation) return;
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserType();
    });
    
    return unsubscribe;
  }, [navigation, loadUserType]);
  
  // Also reload when app comes to foreground
  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        loadUserType();
      }
    });
    
    return () => subscription?.remove();
  }, [loadUserType]);
  
  // Show loading state while loading
  if (loading || userType === null) {
    return null;
  }
  
  // Render appropriate tabs based on user type
  // IMPORTANT: Check for exact match with 'company'
  if (userType && userType.trim().toLowerCase() === 'company') {
    return <CompanyTabs />;
  }
  return <JobSeekerTabs />;
}

// Stack Navigator (includes tabs as one of the screens)
const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { themeColors } = useTheme();
  
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: themeColors.primary,
          },
          headerShown: false,
          headerTintColor: themeColors.textInverse,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Splash screen is the initial screen */}
        <Stack.Screen 
          name="Splash" 
          component={SplashScreen} 
          options={{ headerShown: false }} 
        />
        {/* Onboarding screen */}
        <Stack.Screen 
          name="Onboarding" 
          component={OnboardingScreen} 
          options={{ headerShown: false }} 
        />
        {/* Intro screen */}
        <Stack.Screen 
          name="Intro" 
          component={IntroScreen} 
          options={{ headerShown: false }} 
        />
        {/* Login screen */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        {/* Signup screen */}
        <Stack.Screen 
          name="Signup" 
          component={SignupScreen} 
          options={{ headerShown: false }} 
        />
        {/* The tabs are the main entry screen */}
        <Stack.Screen 
          name="Root" 
          component={MyTabs} 
          options={{ headerShown: false }} 
        />
        {/* Edit Profile screen */}
        <Stack.Screen 
          name="EditProfile" 
          component={EditProfileScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Details screen */}
        <Stack.Screen 
          name="CompanyDetails" 
          component={CompanyDetailsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Job Seeker Details screen */}
        <Stack.Screen 
          name="JobSeekerDetails" 
          component={JobSeekerDetailsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Home screen */}
        <Stack.Screen 
          name="CompanyHome" 
          component={CompanyHomeScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Job Provider Home screen */}
        <Stack.Screen 
          name="JobProviderHome" 
          component={JobProviderHomeScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Post screen */}
        <Stack.Screen 
          name="Post" 
          component={PostScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* My Posts screen */}
        <Stack.Screen 
          name="MyPosts" 
          component={MyPostsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Applications screen */}
        <Stack.Screen 
          name="Applications" 
          component={ApplicationsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Application Details screen */}
        <Stack.Screen 
          name="ApplicationDetails" 
          component={ApplicationDetailsScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ScheduleInterview"
          component={ScheduleInterviewScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Applicant Profile screen */}
        <Stack.Screen 
          name="ApplicantProfile" 
          component={ApplicantProfileScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Manage Jobs screen */}
        <Stack.Screen 
          name="ManageJobs" 
          component={ManageJobsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Profile screen */}
        <Stack.Screen 
          name="CompanyProfile" 
          component={CompanyProfileScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Saved Candidates screen */}
        <Stack.Screen 
          name="SavedCandidates" 
          component={SavedCandidatesScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Saved Jobs screen */}
        <Stack.Screen 
          name="SavedJobs" 
          component={SavedJobsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* My Applications screen */}
        <Stack.Screen 
          name="MyApplications" 
          component={MyApplicationsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Job Seeker Profile screen */}
        <Stack.Screen 
          name="JobSeekerProfile" 
          component={JobSeekerProfileScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Analytics screen */}
        <Stack.Screen 
          name="CompanyAnalytics" 
          component={CompanyAnalyticsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Settings screen */}
        <Stack.Screen 
          name="CompanySettings" 
          component={CompanySettingsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Team Management screen */}
        <Stack.Screen 
          name="TeamManagement" 
          component={TeamManagementScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Reviews screen */}
        <Stack.Screen 
          name="CompanyReviews" 
          component={CompanyReviewsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Job Details screen */}
        <Stack.Screen 
          name="JobDetails" 
          component={JobDetailsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Company Profile View screen */}
        <Stack.Screen 
          name="CompanyProfileView" 
          component={CompanyProfileViewScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Apply Job screen */}
        <Stack.Screen 
          name="ApplyJob" 
          component={ApplyJobScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* My Application Details screen */}
        <Stack.Screen 
          name="MyApplicationDetails" 
          component={MyApplicationDetailsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Settings screen */}
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Security screen */}
        <Stack.Screen 
          name="Security" 
          component={SecurityScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Privacy Policy screen */}
        <Stack.Screen 
          name="PrivacyPolicy" 
          component={PrivacyPolicyScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Terms and Conditions screen */}
        <Stack.Screen 
          name="TermsConditions" 
          component={TermsConditionsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* About screen */}
        <Stack.Screen 
          name="About" 
          component={AboutScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Recent Activity screen */}
        <Stack.Screen 
          name="RecentActivity" 
          component={RecentActivityScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Notifications screen */}
        <Stack.Screen 
          name="Notifications" 
          component={NotificationsScreen}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  try {
    return (
      <ErrorBoundary>
        <SafeAreaProvider>
          <ThemeProvider>
            <ToastProvider>
              <AppNavigator />
            </ToastProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    );
  } catch (error) {
    console.error('App initialization error:', error);
    // Return a minimal fallback UI
    return (
      <ErrorBoundary>
        <SafeAreaProvider>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
            <Text style={{ fontSize: 18, color: '#1F2937' }}>App initialization failed</Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 10 }}>Please restart the app</Text>
          </View>
        </SafeAreaProvider>
      </ErrorBoundary>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 10,
  },
});
