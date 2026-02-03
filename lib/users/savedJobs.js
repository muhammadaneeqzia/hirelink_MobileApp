// lib/users/savedJobs.js - Saved jobs management service (Clean Architecture)
import { supabase } from '../../utils/supabase';

/**
 * Get all saved jobs for a user
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, savedJobs: array|null, error: string|null}>}
 */
export const getSavedJobs = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('saved_jobs')
      .select(`
        id,
        job_post_id,
        created_at,
        posts:job_post_id (
          id,
          user_id,
          post_type,
          title,
          job_title,
          job_description,
          job_location,
          job_salary,
          job_requirements,
          status,
          created_at,
          updated_at,
          users:user_id (
            id,
            full_name,
            profileImg_Url
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return {
        success: false,
        savedJobs: null,
        error: error.message,
      };
    }

    return {
      success: true,
      savedJobs: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get saved jobs error:', error);
    return {
      success: false,
      savedJobs: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Check if a job is saved by user
 * @param {string} userId - User ID
 * @param {string} jobPostId - Job post ID
 * @returns {Promise<{success: boolean, isSaved: boolean, savedJob: object|null, error: string|null}>}
 */
export const checkJobSaved = async (userId, jobPostId) => {
  try {
    const { data, error } = await supabase
      .from('saved_jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('job_post_id', jobPostId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      return {
        success: false,
        isSaved: false,
        savedJob: null,
        error: error.message,
      };
    }

    return {
      success: true,
      isSaved: !!data,
      savedJob: data || null,
      error: null,
    };
  } catch (error) {
    console.error('Check job saved error:', error);
    return {
      success: false,
      isSaved: false,
      savedJob: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Save a job for a user
 * @param {string} userId - User ID
 * @param {string} jobPostId - Job post ID
 * @returns {Promise<{success: boolean, savedJob: object|null, error: string|null}>}
 */
export const saveJob = async (userId, jobPostId) => {
  try {
    // First check if already saved
    const checkResult = await checkJobSaved(userId, jobPostId);
    if (checkResult.success && checkResult.isSaved) {
      return {
        success: true,
        savedJob: checkResult.savedJob,
        error: null,
      };
    }

    const { data, error } = await supabase
      .from('saved_jobs')
      .insert({
        user_id: userId,
        job_post_id: jobPostId,
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        savedJob: null,
        error: error.message,
      };
    }

    return {
      success: true,
      savedJob: data,
      error: null,
    };
  } catch (error) {
    console.error('Save job error:', error);
    return {
      success: false,
      savedJob: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Unsave a job for a user
 * @param {string} userId - User ID
 * @param {string} jobPostId - Job post ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const unsaveJob = async (userId, jobPostId) => {
  try {
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('user_id', userId)
      .eq('job_post_id', jobPostId);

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
    console.error('Unsave job error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Get saved jobs count for a user
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, count: number, error: string|null}>}
 */
export const getSavedJobsCount = async (userId) => {
  try {
    const { count, error } = await supabase
      .from('saved_jobs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) {
      return {
        success: false,
        count: 0,
        error: error.message,
      };
    }

    return {
      success: true,
      count: count || 0,
      error: null,
    };
  } catch (error) {
    console.error('Get saved jobs count error:', error);
    return {
      success: false,
      count: 0,
      error: 'An unexpected error occurred.',
    };
  }
};
