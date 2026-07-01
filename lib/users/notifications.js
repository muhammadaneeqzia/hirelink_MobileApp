// lib/users/notifications.js - Notifications service (Clean Architecture)
import { supabase } from '../../utils/supabase';

/**
 * Get notifications for a user
 * @param {string} userId - User ID
 * @param {boolean} unreadOnly - Get only unread notifications (optional)
 * @param {number} limit - Limit number of notifications (optional)
 * @returns {Promise<{success: boolean, notifications: array|null, error: string|null}>}
 */
export const createNotification = async ({
  user_id,
  type,
  title,
  message,
  related_type = null,
  related_id = null,
}) => {
  try {
    const payload = {
      user_id,
      type,
      title,
      message,
      is_read: false,
      related_type,
      related_id,
    };

    const { data, error } = await supabase
      .from('notifications')
      .insert(payload)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        notification: null,
        error: error.message,
      };
    }

    return {
      success: true,
      notification: data,
      error: null,
    };
  } catch (error) {
    console.error('Create notification error:', error);
    return {
      success: false,
      notification: null,
      error: 'Failed to create notification.',
    };
  }
};

export const getNotifications = async (userId, unreadOnly = false, limit = null) => {
  try {
    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      return {
        success: false,
        notifications: null,
        error: error.message,
      };
    }

    return {
      success: true,
      notifications: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get notifications error:', error);
    return {
      success: false,
      notifications: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get unread notifications count
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, count: number|null, error: string|null}>}
 */
export const getUnreadNotificationsCount = async (userId) => {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) {
      return {
        success: false,
        count: null,
        error: error.message,
      };
    }

    return {
      success: true,
      count: count || 0,
      error: null,
    };
  } catch (error) {
    console.error('Get unread notifications count error:', error);
    return {
      success: false,
      count: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const markNotificationAsRead = async (notificationId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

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
    console.error('Mark notification as read error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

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
    console.error('Mark all notifications as read error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Delete a notification
 * @param {string} notificationId - Notification ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const deleteNotification = async (notificationId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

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
    console.error('Delete notification error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Subscribe to real-time notifications
 * @param {string} userId - User ID
 * @param {function} callback - Callback function to handle new notifications
 * @returns {function} Unsubscribe function
 */
export const subscribeToNotifications = (userId, callback) => {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        if (callback) {
          callback(payload.new);
        }
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
};

/**
 * Subscribe to unread count changes
 * @param {string} userId - User ID
 * @param {function} callback - Callback function to handle count changes
 * @returns {function} Unsubscribe function
 */
export const subscribeToUnreadCount = (userId, callback) => {
  const channel = supabase
    .channel(`notifications_count:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      async () => {
        // Fetch updated count
        const countResult = await getUnreadNotificationsCount(userId);
        if (countResult.success && callback) {
          callback(countResult.count);
        }
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
};
