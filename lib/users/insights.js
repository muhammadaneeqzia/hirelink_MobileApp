import { supabase } from '../../utils/supabase';
import { getUserApplications } from './applications';

const getMonthStart = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

const getWeekStart = () => {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);
  return weekStart;
};

export const recordProfileView = async (profileUserId, viewerUserId = null) => {
  try {
    if (!profileUserId || profileUserId === viewerUserId) {
      return { success: true, error: null };
    }

    const { error } = await supabase.from('profile_views').insert({
      profile_user_id: profileUserId,
      viewer_user_id: viewerUserId,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Record profile view error:', error);
    return { success: false, error: 'Failed to record profile view.' };
  }
};

export const getSeekerInsights = async (userId) => {
  try {
    const applicationsResult = await getUserApplications(userId);
    const monthStart = getMonthStart();
    const weekStart = getWeekStart();

    const applications = applicationsResult.success && applicationsResult.applications
      ? applicationsResult.applications
      : [];

    const applicationsThisMonth = applications.filter((application) => {
      const createdAt = new Date(application.created_at);
      return createdAt >= monthStart;
    }).length;

    let profileViewsThisWeek = 0;
    const { count, error } = await supabase
      .from('profile_views')
      .select('*', { count: 'exact', head: true })
      .eq('profile_user_id', userId)
      .gte('created_at', weekStart.toISOString());

    if (!error) {
      profileViewsThisWeek = count || 0;
    }

    return {
      success: true,
      insights: {
        applicationsThisMonth,
        profileViewsThisWeek,
        totalApplications: applications.length,
      },
      error: null,
    };
  } catch (error) {
    console.error('Get seeker insights error:', error);
    return {
      success: false,
      insights: {
        applicationsThisMonth: 0,
        profileViewsThisWeek: 0,
        totalApplications: 0,
      },
      error: 'Failed to load application insights.',
    };
  }
};
