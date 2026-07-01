// lib/users/posts.js - Posts management service (Clean Architecture)
import { supabase } from '../../utils/supabase';

/**
 * Get user posts
 * @param {string} userId - User ID (optional, if not provided gets all posts)
 * @param {string} postType - Filter by post type ('job', 'update', 'post') (optional)
 * @param {number} limit - Limit number of posts (optional)
 * @returns {Promise<{success: boolean, posts: array|null, error: string|null}>}
 */
export const getPosts = async (userId = null, postType = null, limit = null) => {
  try {
    let query = supabase
      .from('posts')
      .select(`
        id,
        user_id,
        post_type,
        title,
        content,
        image_url,
        video_url,
        job_title,
        job_description,
        job_location,
        job_salary,
        job_requirements,
        views,
        likes,
        comments_count,
        status,
        created_at,
        updated_at,
        users:user_id (
          id,
          full_name,
          profileImg_Url,
          user_type
        )
      `)
      .order('created_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    if (postType) {
      query = query.eq('post_type', postType);
    }

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      return {
        success: false,
        posts: null,
        error: error.message,
      };
    }

    return {
      success: true,
      posts: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get posts error:', error);
    return {
      success: false,
      posts: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get a single post by ID
 * @param {string} postId - Post ID
 * @returns {Promise<{success: boolean, post: object|null, error: string|null}>}
 */
export const getPostById = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        id,
        user_id,
        post_type,
        title,
        content,
        image_url,
        video_url,
        job_title,
        job_description,
        job_location,
        job_salary,
        job_requirements,
        views,
        likes,
        comments_count,
        status,
        created_at,
        updated_at,
        users:user_id (
          id,
          full_name,
          profileImg_Url,
          user_type
        )
      `)
      .eq('id', postId)
      .single();

    if (error) {
      return {
        success: false,
        post: null,
        error: error.message,
      };
    }

    return {
      success: true,
      post: data,
      error: null,
    };
  } catch (error) {
    console.error('Get post by ID error:', error);
    return {
      success: false,
      post: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Create a new post
 * @param {string} userId - User ID
 * @param {object} postData - Post data
 * @returns {Promise<{success: boolean, post: object|null, error: string|null}>}
 * 
 */
export const createPost = async (userId, postData) => {
  try {
    const { post_type, title, content, image_url, video_url, job_title, job_description, job_location, job_salary, job_requirements } = postData;

    if (!post_type) {
      return {
        success: false,
        post: null,
        error: 'Post type is required',
      };
    }

    // Validate based on post type
    if (post_type === 'job') {
      if (!title || !job_title || !job_description || !job_location) {
        return {
          success: false,
          post: null,
          error: 'Job title, description, and location are required for job posts',
        };
      }
    } else {
      if (!title || !content) {
        return {
          success: false,
          post: null,
          error: 'Title and content are required',
        };
      }
    }

    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: userId,
        post_type,
        title,
        content,
        image_url,
        video_url,
        job_title,
        job_description,
        job_location,
        job_salary,
        job_requirements,
        status: post_type === 'job' ? 'active' : null, // Only job posts have status
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        post: null,
        error: error.message,
      };
    }

    return {
      success: true,
      post: data,
      error: null,
    };
  } catch (error) {
    console.error('Create post error:', error);
    return {
      success: false,
      post: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Update a post
 * @param {string} postId - Post ID
 * @param {object} updates - Fields to update
 * @returns {Promise<{success: boolean, post: object|null, error: string|null}>}
 */
export const updatePost = async (postId, updates) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .update(updates)
      .eq('id', postId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        post: null,
        error: error.message,
      };
    }

    return {
      success: true,
      post: data,
      error: null,
    };
  } catch (error) {
    console.error('Update post error:', error);
    return {
      success: false,
      post: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Delete a post
 * @param {string} postId - Post ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const deletePost = async (postId) => {
  try {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);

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
    console.error('Delete post error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Increment post views
 * @param {string} postId - Post ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const incrementPostViews = async (postId) => {
  try {
    const { error } = await supabase.rpc('increment_post_views', {
      post_id: postId,
    });

    if (error) {
      // If RPC doesn't exist, use update instead
      const { data: post } = await supabase
        .from('posts')
        .select('views')
        .eq('id', postId)
        .single();

      if (post) {
        await supabase
          .from('posts')
          .update({ views: (post.views || 0) + 1 })
          .eq('id', postId);
      }
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error('Increment post views error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred.',
    };
  }
};
