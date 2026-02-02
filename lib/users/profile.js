// lib/users/profile.js - Profile management service (Clean Architecture)
import { supabase } from '../../utils/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

/**
 * Upload image to Supabase Storage
 * @param {string} uri - Local image URI
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path in bucket
 * @returns {Promise<{success: boolean, url: string|null, error: string|null}>}
 */
export const uploadImageToStorage = async (uri, bucket, path) => {
  try {
    // Convert URI to blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Get file extension
    const fileExt = uri.split('.').pop();
    const fileName = `${path}.${fileExt}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, blob, {
        contentType: `image/${fileExt}`,
        upsert: true,
      });

    if (error) {
      return {
        success: false,
        url: null,
        error: error.message,
      };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return {
      success: true,
      url: urlData.publicUrl,
      error: null,
    };
  } catch (error) {
    console.error('Upload image error:', error);
    return {
      success: false,
      url: null,
      error: 'Failed to upload image. Please try again.',
    };
  }
};

/**
 * Pick image from gallery or camera
 * @param {string} source - 'gallery' or 'camera'
 * @returns {Promise<{success: boolean, uri: string|null, error: string|null}>}
 */
export const pickImage = async (source = 'gallery') => {
  try {
    // Request permissions
    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          uri: null,
          error: 'Camera permission is required',
        };
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          uri: null,
          error: 'Media library permission is required',
        };
      }
    }

    // Launch image picker
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

    if (result.canceled) {
      return {
        success: false,
        uri: null,
        error: 'Image selection cancelled',
      };
    }

    return {
      success: true,
      uri: result.assets[0].uri,
      error: null,
    };
  } catch (error) {
    console.error('Pick image error:', error);
    return {
      success: false,
      uri: null,
      error: 'Failed to pick image. Please try again.',
    };
  }
};

/**
 * Pick banner image (wider aspect ratio)
 * @param {string} source - 'gallery' or 'camera'
 * @returns {Promise<{success: boolean, uri: string|null, error: string|null}>}
 */
export const pickBannerImage = async (source = 'gallery') => {
  try {
    // Request permissions
    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          uri: null,
          error: 'Camera permission is required',
        };
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          uri: null,
          error: 'Media library permission is required',
        };
      }
    }

    // Launch image picker with banner aspect ratio
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [16, 9], // Banner aspect ratio
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [16, 9], // Banner aspect ratio
          quality: 0.8,
        });

    if (result.canceled) {
      return {
        success: false,
        uri: null,
        error: 'Image selection cancelled',
      };
    }

    return {
      success: true,
      uri: result.assets[0].uri,
      error: null,
    };
  } catch (error) {
    console.error('Pick banner image error:', error);
    return {
      success: false,
      uri: null,
      error: 'Failed to pick image. Please try again.',
    };
  }
};

/**
 * Update profile image
 * @param {string} userId - User ID
 * @param {string} imageUri - Local image URI
 * @returns {Promise<{success: boolean, url: string|null, error: string|null}>}
 */
export const updateProfileImage = async (userId, imageUri) => {
  try {
    // Upload image to storage
    const uploadResult = await uploadImageToStorage(
      imageUri,
      'profile-images',
      `profile-${userId}`
    );

    if (!uploadResult.success) {
      return uploadResult;
    }

    // Update user profile with image URL
    const { updateUserProfile } = await import('./users');
    const updateResult = await updateUserProfile(userId, {
      profileImg_Url: uploadResult.url,
    });

    if (!updateResult.success) {
      return {
        success: false,
        url: null,
        error: updateResult.error,
      };
    }

    return {
      success: true,
      url: uploadResult.url,
      error: null,
    };
  } catch (error) {
    console.error('Update profile image error:', error);
    return {
      success: false,
      url: null,
      error: 'Failed to update profile image. Please try again.',
    };
  }
};

/**
 * Update banner image
 * @param {string} userId - User ID
 * @param {string} imageUri - Local image URI
 * @returns {Promise<{success: boolean, url: string|null, error: string|null}>}
 */
export const updateBannerImage = async (userId, imageUri) => {
  try {
    // Upload image to storage
    const uploadResult = await uploadImageToStorage(
      imageUri,
      'banner-images',
      `banner-${userId}`
    );

    if (!uploadResult.success) {
      return uploadResult;
    }

    // Update user profile with banner URL
    const { updateUserProfile } = await import('./users');
    const updateResult = await updateUserProfile(userId, {
      bannerImg_Url: uploadResult.url,
    });

    if (!updateResult.success) {
      return {
        success: false,
        url: null,
        error: updateResult.error,
      };
    }

    return {
      success: true,
      url: uploadResult.url,
      error: null,
    };
  } catch (error) {
    console.error('Update banner image error:', error);
    return {
      success: false,
      url: null,
      error: 'Failed to update banner image. Please try again.',
    };
  }
};

/**
 * Upload file (PDF/DOC) to Supabase Storage
 * @param {string} uri - Local file URI
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path in bucket
 * @param {string} mimeType - File MIME type
 * @returns {Promise<{success: boolean, url: string|null, error: string|null}>}
 */
export const uploadFileToStorage = async (uri, bucket, path, mimeType) => {
  try {
    // Convert URI to blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Get file extension from MIME type or URI
    let fileExt = 'pdf';
    if (mimeType) {
      if (mimeType.includes('pdf')) fileExt = 'pdf';
      else if (mimeType.includes('word') || mimeType.includes('msword')) fileExt = 'doc';
      else if (mimeType.includes('vnd.openxmlformats-officedocument.wordprocessingml')) fileExt = 'docx';
    } else {
      const uriExt = uri.split('.').pop();
      if (uriExt) fileExt = uriExt.toLowerCase();
    }

    const fileName = `${path}.${fileExt}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, blob, {
        contentType: mimeType || `application/${fileExt}`,
        upsert: true,
      });

    if (error) {
      return {
        success: false,
        url: null,
        error: error.message,
      };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return {
      success: true,
      url: urlData.publicUrl,
      error: null,
    };
  } catch (error) {
    console.error('Upload file error:', error);
    return {
      success: false,
      url: null,
      error: 'Failed to upload file. Please try again.',
    };
  }
};

/**
 * Pick CV document (PDF/DOC)
 * @returns {Promise<{success: boolean, uri: string|null, name: string|null, mimeType: string|null, error: string|null}>}
 */
export const pickCV = async () => {
  try {
    // Launch document picker
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return {
        success: false,
        uri: null,
        name: null,
        mimeType: null,
        error: 'Document selection cancelled',
      };
    }

    return {
      success: true,
      uri: result.assets[0].uri,
      name: result.assets[0].name,
      mimeType: result.assets[0].mimeType,
      error: null,
    };
  } catch (error) {
    console.error('Pick CV error:', error);
    return {
      success: false,
      uri: null,
      name: null,
      mimeType: null,
      error: 'Failed to pick document. Please try again.',
    };
  }
};

/**
 * Update CV
 * @param {string} userId - User ID
 * @param {string} fileUri - Local file URI
 * @param {string} mimeType - File MIME type
 * @returns {Promise<{success: boolean, url: string|null, error: string|null}>}
 */
export const updateCV = async (userId, fileUri, mimeType) => {
  try {
    // Upload CV to storage
    const uploadResult = await uploadFileToStorage(
      fileUri,
      'cvs',
      `cv-${userId}`,
      mimeType
    );

    if (!uploadResult.success) {
      return uploadResult;
    }

    // Update user profile with CV URL
    const { updateUserProfile } = await import('./users');
    const updateResult = await updateUserProfile(userId, {
      cv_Url: uploadResult.url,
    });

    if (!updateResult.success) {
      return {
        success: false,
        url: null,
        error: updateResult.error,
      };
    }

    return {
      success: true,
      url: uploadResult.url,
      error: null,
    };
  } catch (error) {
    console.error('Update CV error:', error);
    return {
      success: false,
      url: null,
      error: 'Failed to update CV. Please try again.',
    };
  }
};
