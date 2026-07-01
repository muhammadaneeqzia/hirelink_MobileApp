// lib/users/users.js - User authentication and database operations
import { supabase } from '../../utils/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveSession, clearSession, updateUserData, getUserData } from '../auth/session';

/**
 * Sign up a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} fullName - User full name
 * @param {string} userType - 'company' or 'jobSeeker' (optional, defaults to 'jobSeeker')
 * @returns {Promise<{success: boolean, user: object|null, error: string|null}>}
 */
export const signUpUser = async (email, password, fullName, userType = 'jobSeeker') => {
  try {
    // Validate inputs
    if (!email || !password || !fullName) {
      return {
        success: false,
        user: null,
        error: 'Please fill in all required fields',
      };
    }

    if (password.length < 6) {
      return {
        success: false,
        user: null,
        error: 'Password must be at least 6 characters long',
      };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        success: false,
        user: null,
        error: 'Please enter a valid email address',
      };
    }

    // Determine user type if not provided
    // IMPORTANT: Use the passed userType, don't guess from email
    const finalUserType = userType && userType !== 'jobSeeker' ? userType : 
      (userType || (email.includes('company') || email.includes('employer') ? 'company' : 'jobSeeker'));

    // Sign up with Supabase Auth
    // Note: Email confirmation can be disabled in Supabase Dashboard > Authentication > Settings
    // to avoid rate limit issues during development
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password,
      options: {
        data: {
          full_name: fullName.trim(),
          user_type: finalUserType,
        },
        // Auto-confirm email to avoid rate limit issues (requires Supabase config)
        // This bypasses email verification
      },
    });

    if (error) {
      // Handle rate limit errors specifically
      const errorMessage = error.message || '';
      const lowerErrorMessage = errorMessage.toLowerCase();
      
      if (
        lowerErrorMessage.includes('rate limit') ||
        lowerErrorMessage.includes('too many requests') ||
        lowerErrorMessage.includes('email rate limit') ||
        lowerErrorMessage.includes('rate_limit_exceeded') ||
        error.status === 429 ||
        error.code === '429'
      ) {
        return {
          success: false,
          user: null,
          error: 'Too many signup attempts. Please wait a few minutes before trying again. If you already have an account, please sign in instead.',
        };
      }

      // Handle email already exists
      if (
        lowerErrorMessage.includes('already registered') ||
        lowerErrorMessage.includes('user already exists') ||
        lowerErrorMessage.includes('email already confirmed') ||
        lowerErrorMessage.includes('user already registered')
      ) {
        return {
          success: false,
          user: null,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }

      // Handle invalid email
      if (lowerErrorMessage.includes('invalid email') || lowerErrorMessage.includes('email format')) {
        return {
          success: false,
          user: null,
          error: 'Please enter a valid email address.',
        };
      }

      // Generic error with helpful message
      return {
        success: false,
        user: null,
        error: errorMessage || 'Failed to create account. Please check your information and try again.',
      };
    }

    if (data.user) {
      // Ensure user profile exists in users table
      // Wait a bit for trigger to complete, then update if needed
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Use upsert with explicit update to ensure user_type is set correctly
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .upsert({
          id: data.user.id,
          email: email.trim(),
          full_name: fullName.trim(),
          user_type: finalUserType,
        }, {
          onConflict: 'id',
        })
        .select('user_type, full_name, email')
        .single();

      // Always verify and update user_type to ensure it's correct
      // This handles the case where trigger might have set it to default
      if (profileData?.user_type !== finalUserType) {
        const { error: updateError } = await supabase
          .from('users')
          .update({ user_type: finalUserType })
          .eq('id', data.user.id);
        
        if (updateError) {
          console.error('Error updating user_type:', updateError);
        }
      }

      if (profileError) {
        console.error('Profile creation error:', profileError);
        // If upsert fails, try direct update
        const { error: updateError } = await supabase
          .from('users')
          .update({ user_type: finalUserType, full_name: fullName.trim() })
          .eq('id', data.user.id);
        
        if (updateError) {
          console.error('Profile update error:', updateError);
        }
      }

      // Store user data in AsyncStorage
      await saveUserToStorage(data.user, {
        userType: finalUserType,
        fullName: fullName.trim(),
      });

      // Save session if available (user is auto-confirmed)
      if (data.session) {
        await saveSession(data.session, {
          userType: finalUserType,
          fullName: fullName.trim(),
          email: data.user.email,
          userId: data.user.id,
        });
      }

      // Check if email confirmation is required
      // If user is confirmed, they can login immediately
      // Otherwise, they need to verify email
      const needsEmailConfirmation = !data.user.email_confirmed_at && !data.session;

      return {
        success: true,
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: fullName.trim(),
          userType: finalUserType,
          emailConfirmed: !!data.user.email_confirmed_at,
        },
        needsEmailConfirmation,
        error: null,
      };
    }

    return {
      success: false,
      user: null,
      error: 'Failed to create user account',
    };
  } catch (error) {
    console.error('Signup error:', error);
    return {
      success: false,
      user: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Sign in an existing user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{success: boolean, user: object|null, error: string|null}>}
 */
export const signInUser = async (email, password) => {
  try {
    // Validate inputs
    if (!email || !password) {
      return {
        success: false,
        user: null,
        error: 'Please fill in all fields',
      };
    }

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) {
      return {
        success: false,
        user: null,
        error: error.message,
      };
    }

    if (data && data.user) {
      // Fetch user profile from users table
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      // Log users table data
      console.log('📊 [USERS TABLE DATA] ===========================================');
      console.log('📊 [USERS TABLE DATA] User Data from Database:', JSON.stringify(profileData, null, 2));
      console.log('📊 [USERS TABLE DATA] ===========================================');

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError);
      }

      // Prepare data for storage
      const userType = profileData?.user_type || 'jobSeeker';
      const storageData = {
        userType: userType,
        fullName: profileData?.full_name || '',
        profileImgUrl: profileData?.profileImg_Url || null,
        bannerImgUrl: profileData?.bannerImg_Url || null,
      };

      // Store user data in AsyncStorage
      await saveUserToStorage(data.user, storageData);

      // Save session for persistence
      if (data.session) {
        await saveSession(data.session, {
          userType: userType,
        fullName: profileData?.full_name || '',
        profileImgUrl: profileData?.profileImg_Url || null,
          bannerImgUrl: profileData?.bannerImg_Url || null,
          email: data.user.email,
          userId: data.user.id,
      });
      }

      return {
        success: true,
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: profileData?.full_name || '',
          userType: userType,
          profileImgUrl: profileData?.profileImg_Url || null,
        },
        error: null,
      };
    }

    return {
      success: false,
      user: null,
      error: 'Failed to sign in',
    };
  } catch (error) {
    console.error('Sign in error:', error);
    return {
      success: false,
      user: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Send password reset email
 * @param {string} email - User email
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const resetPassword = async (email) => {
  try {
    if (!email) {
      return {
        success: false,
        error: 'Please enter your email address',
      };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        success: false,
        error: 'Please enter a valid email address',
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: 'hirelink://reset-password',
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Reset password error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Sign out the current user
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const signOutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      console.warn('Supabase sign out warning:', error.message);
    }
  } catch (error) {
    console.warn('Supabase sign out warning:', error);
  }

  try {
    await clearSession();
    await clearUserFromStorage();
    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Sign out cleanup error:', error);
    return {
      success: false,
      error: 'Failed to clear local session. Please try again.',
    };
  }
};

/**
 * Get current user session
 * @returns {Promise<{success: boolean, user: object|null, error: string|null}>}
 */
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      return {
        success: false,
        user: null,
        error: error.message,
      };
    }

    if (user) {
      // Fetch user profile
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('user_type, full_name, profileImg_Url, bannerImg_Url, about, phone, cv_Url, location, website, industry, company_size, founded')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
      }

      const userType = profileData?.user_type || 'jobSeeker';

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          fullName: profileData?.full_name || '',
          userType: userType,
          profileImgUrl: profileData?.profileImg_Url || null,
          bannerImgUrl: profileData?.bannerImg_Url || null,
          about: profileData?.about || null,
          phone: profileData?.phone || null,
          cvUrl: profileData?.cv_Url || null,
          location: profileData?.location || null,
          website: profileData?.website || null,
          industry: profileData?.industry || null,
          companySize: profileData?.company_size || null,
          founded: profileData?.founded || null,
        },
        error: null,
      };
    }

    return {
      success: false,
      user: null,
      error: 'No user session found',
    };
  } catch (error) {
    console.error('Get current user error:', error);
    return {
      success: false,
      user: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get user profile by ID
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, user: object|null, error: string|null}>}
 */
export const getUserProfile = async (userId) => {
  try {
    if (!userId) {
      return {
        success: false,
        user: null,
        error: 'User ID is required',
      };
    }

    const { data, error } = await supabase
      .from('users')
      .select('id, email, full_name, profileImg_Url, bannerImg_Url, about, phone, cv_Url, location, website, industry, company_size, founded, user_type, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      // Check if it's a "no rows" error (PGRST116)
      if (error.code === 'PGRST116') {
        return {
          success: false,
          user: null,
          error: 'User profile not found',
        };
      }
      return {
        success: false,
        user: null,
        error: error.message,
      };
    }

    if (!data) {
      return {
        success: false,
        user: null,
        error: 'User profile not found',
      };
    }

    return {
      success: true,
      user: data,
      error: null,
    };
  } catch (error) {
    console.error('Get user profile error:', error);
    return {
      success: false,
      user: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {object} updates - Object with fields to update (full_name, profileImg_Url, bannerImg_Url, about, user_type)
 * @returns {Promise<{success: boolean, user: object|null, error: string|null}>}
 */
export const updateUserProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        user: null,
        error: error.message,
      };
    }

    // Update AsyncStorage if needed
    if (updates.full_name) {
      await AsyncStorage.setItem('userName', updates.full_name);
    }
    if (updates.profileImg_Url !== undefined) {
      await AsyncStorage.setItem('profileImgUrl', updates.profileImg_Url || '');
    }
      if (updates.bannerImg_Url !== undefined) {
        await AsyncStorage.setItem('bannerImgUrl', updates.bannerImg_Url || '');
      }
    if (updates.user_type) {
      await AsyncStorage.setItem('userType', updates.user_type);
    }

      // Update session user data
      const userDataResult = await getUserData();
      if (userDataResult.success && userDataResult.userData) {
        const updatedUserData = {
          ...userDataResult.userData,
          ...(updates.full_name && { fullName: updates.full_name }),
          ...(updates.profileImg_Url !== undefined && { profileImgUrl: updates.profileImg_Url }),
          ...(updates.bannerImg_Url !== undefined && { bannerImgUrl: updates.bannerImg_Url }),
          ...(updates.user_type && { userType: updates.user_type }),
        };
        await updateUserData(updatedUserData);
      }

    return {
      success: true,
      user: data,
      error: null,
    };
  } catch (error) {
    console.error('Update profile error:', error);
    return {
      success: false,
      user: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Save user data to AsyncStorage
 * @param {object} user - Supabase user object
 * @param {object} profileData - Additional profile data
 */
const saveUserToStorage = async (user, profileData = {}) => {
  try {
    await AsyncStorage.setItem('userId', user.id);
    await AsyncStorage.setItem('userEmail', user.email || '');
    
    if (profileData.userType) {
      await AsyncStorage.setItem('userType', profileData.userType);
    }
    if (profileData.fullName) {
      await AsyncStorage.setItem('userName', profileData.fullName);
    }
    if (profileData.profileImgUrl) {
      await AsyncStorage.setItem('profileImgUrl', profileData.profileImgUrl);
    }
    if (profileData.bannerImgUrl) {
      await AsyncStorage.setItem('bannerImgUrl', profileData.bannerImgUrl);
    }
  } catch (error) {
    console.error('Error saving user to storage:', error);
  }
};

/**
 * Clear user data from AsyncStorage
 */
const clearUserFromStorage = async () => {
  try {
    await AsyncStorage.multiRemove([
      'userId',
      'userEmail',
      'userType',
      'userName',
      'profileImgUrl',
      'bannerImgUrl',
    ]);
  } catch (error) {
    console.error('Error clearing user from storage:', error);
  }
};

/**
 * Get user data from AsyncStorage
 * @returns {Promise<object|null>}
 */
export const getUserFromStorage = async () => {
  try {
    const [userId, userEmail, userType, userName, profileImgUrl, bannerImgUrl] = await AsyncStorage.multiGet([
      'userId',
      'userEmail',
      'userType',
      'userName',
      'profileImgUrl',
      'bannerImgUrl',
    ]);

    if (!userId[1]) {
      return null;
    }

    return {
      id: userId[1],
      email: userEmail[1] || '',
      userType: userType[1] || 'jobSeeker',
      userName: userName[1] || '',
      profileImgUrl: profileImgUrl[1] || null,
      bannerImgUrl: bannerImgUrl[1] || null,
    };
  } catch (error) {
    console.error('Error getting user from storage:', error);
    return null;
  }
};
