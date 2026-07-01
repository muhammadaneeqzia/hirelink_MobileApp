// lib/auth/session.js - Session management service (Clean Architecture)
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { supabase } from '../../utils/supabase';

// Helper to check if Supabase is properly configured
const isSupabaseConfigured = () => {
  const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.SUPABASE_URL || '';
  return supabaseUrl && supabaseUrl !== '' && !supabaseUrl.includes('placeholder');
};

const SESSION_KEY = 'user_session';
const USER_DATA_KEY = 'user_data';

/**
 * Save user session to AsyncStorage
 * @param {object} session - Supabase session object
 * @param {object} userData - User profile data
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const saveSession = async (session, userData) => {
  try {
    if (!session || !session.access_token) {
      return {
        success: false,
        error: 'Invalid session data',
      };
    }

    // Save session data
    const sessionData = {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
      expires_in: session.expires_in,
      token_type: session.token_type,
      user: {
        id: session.user?.id,
        email: session.user?.email,
        created_at: session.user?.created_at,
      },
    };

    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));

    // Save user profile data
    if (userData) {
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Save session error:', error);
    return {
      success: false,
      error: 'Failed to save session',
    };
  }
};

/**
 * Get saved session from AsyncStorage
 * @returns {Promise<{success: boolean, session: object|null, userData: object|null, error: string|null}>}
 */
export const getSession = async () => {
  try {
    const [sessionStr, userDataStr] = await AsyncStorage.multiGet([
      SESSION_KEY,
      USER_DATA_KEY,
    ]);

    if (!sessionStr[1]) {
      return {
        success: false,
        session: null,
        userData: null,
        error: 'No session found',
      };
    }

    const session = JSON.parse(sessionStr[1]);
    const userData = userDataStr[1] ? JSON.parse(userDataStr[1]) : null;

    // Check if session is expired
    if (session.expires_at) {
      const expiresAt = new Date(session.expires_at * 1000);
      const now = new Date();
      
      if (now >= expiresAt) {
        // Session expired, clear it
        await clearSession();
        return {
          success: false,
          session: null,
          userData: null,
          error: 'Session expired',
        };
      }
    }

    return {
      success: true,
      session,
      userData,
      error: null,
    };
  } catch (error) {
    console.error('Get session error:', error);
    return {
      success: false,
      session: null,
      userData: null,
      error: 'Failed to get session',
    };
  }
};

/**
 * Restore session to Supabase
 * @returns {Promise<{success: boolean, session: object|null, error: string|null}>}
 */
export const restoreSession = async () => {
  try {
    const sessionResult = await getSession();
    
    if (!sessionResult.success || !sessionResult.session) {
      return {
        success: false,
        session: null,
        error: sessionResult.error || 'No session found',
      };
    }

    const { session } = sessionResult;

    // Check if Supabase client is valid (not a dummy client)
    if (!isSupabaseConfigured()) {
      // Using dummy client, cannot restore session
      return {
        success: false,
        session: null,
        error: 'Supabase not configured',
      };
    }

    // Set session in Supabase client with error handling
    try {
      const { data, error } = await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      });

      if (error) {
        // If session is invalid, clear it
        await clearSession();
        return {
          success: false,
          session: null,
          error: error.message,
        };
      }

      // Update session in storage with fresh data
      if (data?.session) {
        await saveSession(data.session, sessionResult.userData);
      }

      return {
        success: true,
        session: data?.session || session,
        error: null,
      };
    } catch (supabaseError) {
      console.error('Supabase setSession error:', supabaseError);
      // If Supabase call fails, clear session and return error
      await clearSession();
      return {
        success: false,
        session: null,
        error: 'Failed to restore session with Supabase',
      };
    }
  } catch (error) {
    console.error('Restore session error:', error);
    return {
      success: false,
      session: null,
      error: 'Failed to restore session',
    };
  }
};

/**
 * Check if user has a valid session
 * @returns {Promise<{success: boolean, isAuthenticated: boolean, error: string|null}>}
 */
export const checkSession = async () => {
  try {
    // Check if Supabase client is valid (not a dummy client)
    if (!isSupabaseConfigured()) {
      // Using dummy client, cannot check session - treat as not authenticated
      return {
        success: true,
        isAuthenticated: false,
        error: null,
      };
    }

    // First check AsyncStorage
    const sessionResult = await getSession();
    
    if (!sessionResult.success) {
      return {
        success: true,
        isAuthenticated: false,
        error: null,
      };
    }

    // Try to restore session
    const restoreResult = await restoreSession();
    
    if (!restoreResult.success) {
      return {
        success: true,
        isAuthenticated: false,
        error: null,
      };
    }

    // Verify with Supabase - wrap in try-catch for safety
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        await clearSession();
        return {
          success: true,
          isAuthenticated: false,
          error: null,
        };
      }

      return {
        success: true,
        isAuthenticated: true,
        error: null,
      };
    } catch (supabaseError) {
      console.error('Supabase getUser error:', supabaseError);
      // If Supabase call fails, clear session and treat as not authenticated
      await clearSession();
      return {
        success: true,
        isAuthenticated: false,
        error: null,
      };
    }
  } catch (error) {
    console.error('Check session error:', error);
    // Always return success: true to prevent app crash
    // Treat errors as "not authenticated" rather than failure
    return {
      success: true,
      isAuthenticated: false,
      error: null,
    };
  }
};

/**
 * Clear session from AsyncStorage
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const clearSession = async () => {
  try {
    await AsyncStorage.multiRemove([SESSION_KEY, USER_DATA_KEY]);
    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Clear session error:', error);
    return {
      success: false,
      error: 'Failed to clear session',
    };
  }
};

/**
 * Update user data in session
 * @param {object} userData - Updated user data
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const updateUserData = async (userData) => {
  try {
    if (!userData) {
      return {
        success: false,
        error: 'User data is required',
      };
    }

    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Update user data error:', error);
    return {
      success: false,
      error: 'Failed to update user data',
    };
  }
};

/**
 * Get user data from session
 * @returns {Promise<{success: boolean, userData: object|null, error: string|null}>}
 */
export const getUserData = async () => {
  try {
    const userDataStr = await AsyncStorage.getItem(USER_DATA_KEY);
    
    if (!userDataStr) {
      return {
        success: false,
        userData: null,
        error: 'No user data found',
      };
    }

    const userData = JSON.parse(userDataStr);
    return {
      success: true,
      userData,
      error: null,
    };
  } catch (error) {
    console.error('Get user data error:', error);
    return {
      success: false,
      userData: null,
      error: 'Failed to get user data',
    };
  }
};
