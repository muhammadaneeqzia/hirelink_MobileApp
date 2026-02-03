// lib/users/analytics.js - Analytics service for companies (Clean Architecture)
import { supabase } from '../../utils/supabase';
import { getCompanyApplications } from './applications';
import { getPosts } from './posts';

/**
 * Get analytics data for a company
 * @param {string} companyUserId - Company user ID
 * @param {string} timeRange - Time range ('7d', '30d', '90d', '1y')
 * @returns {Promise<{success: boolean, analytics: object|null, error: string|null}>}
 */
export const getCompanyAnalytics = async (companyUserId, timeRange = '30d') => {
  try {
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    // Get all job posts for this company
    const postsResult = await getPosts(companyUserId, 'job', null);
    if (!postsResult.success) {
      return {
        success: false,
        analytics: null,
        error: postsResult.error,
      };
    }

    const allJobPosts = postsResult.posts || [];
    const jobPostIds = allJobPosts.map(post => post.id);

    // Get active jobs (status = 'active')
    const activeJobs = allJobPosts.filter(post => post.status === 'active');

    // Get total views
    const totalViews = allJobPosts.reduce((sum, post) => sum + (post.views || 0), 0);

    // Get applications
    const applicationsResult = await getCompanyApplications(companyUserId);
    if (!applicationsResult.success) {
      return {
        success: false,
        analytics: null,
        error: applicationsResult.error,
      };
    }

    const allApplications = applicationsResult.applications || [];
    
    // Filter applications by time range
    const filteredApplications = allApplications.filter(app => {
      const appDate = new Date(app.created_at);
      return appDate >= startDate;
    });

    // Calculate response rate (applications with status other than 'pending')
    const respondedApplications = allApplications.filter(
      app => app.status !== 'pending'
    );
    const responseRate = allApplications.length > 0
      ? Math.round((respondedApplications.length / allApplications.length) * 100)
      : 0;

    // Calculate average time to hire (for accepted applications)
    const acceptedApplications = allApplications.filter(
      app => app.status === 'accepted'
    );
    let avgTimeToHire = 0;
    if (acceptedApplications.length > 0) {
      const timeToHireSum = acceptedApplications.reduce((sum, app) => {
        const appDate = new Date(app.created_at);
        const acceptDate = new Date(app.updated_at);
        const days = Math.ceil((acceptDate - appDate) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0);
      avgTimeToHire = Math.round(timeToHireSum / acceptedApplications.length);
    }

    // Get top performing job (by views)
    const topPerformingJob = allJobPosts.length > 0
      ? allJobPosts.reduce((top, post) => 
          (post.views || 0) > (top.views || 0) ? post : top
        )
      : null;

    // Calculate previous period for comparison
    const periodDays = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);
    
    const previousApplications = allApplications.filter(app => {
      const appDate = new Date(app.created_at);
      return appDate >= previousStartDate && appDate < startDate;
    });

    // Calculate trends
    const applicationsTrend = previousApplications.length > 0
      ? Math.round(((filteredApplications.length - previousApplications.length) / previousApplications.length) * 100)
      : filteredApplications.length > 0 ? 100 : 0;

    return {
      success: true,
      analytics: {
        totalViews,
        totalApplications: allApplications.length,
        activeJobs: activeJobs.length,
        responseRate,
        avgTimeToHire: avgTimeToHire > 0 ? `${avgTimeToHire} days` : 'N/A',
        topPerformingJob: topPerformingJob?.job_title || topPerformingJob?.title || 'N/A',
        applicationsTrend,
        viewsTrend: 0, // Can be calculated if we track views over time
      },
      error: null,
    };
  } catch (error) {
    console.error('Get company analytics error:', error);
    return {
      success: false,
      analytics: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get applications chart data (daily/weekly)
 * @param {string} companyUserId - Company user ID
 * @param {string} timeRange - Time range ('7d', '30d', '90d', '1y')
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getApplicationsChartData = async (companyUserId, timeRange = '7d') => {
  try {
    const applicationsResult = await getCompanyApplications(companyUserId);
    if (!applicationsResult.success) {
      return {
        success: false,
        data: null,
        error: applicationsResult.error,
      };
    }

    const allApplications = applicationsResult.applications || [];
    
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // Filter applications by time range
    const filteredApplications = allApplications.filter(app => {
      const appDate = new Date(app.created_at);
      return appDate >= startDate;
    });

    // Group by day/week
    const chartData = [];
    
    if (timeRange === '7d') {
      // Daily data for 7 days
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        
        const count = filteredApplications.filter(app => {
          const appDate = new Date(app.created_at);
          return appDate >= date && appDate < nextDate;
        }).length;
        
        chartData.push({
          label: days[date.getDay()],
          value: count,
        });
      }
    } else {
      // Weekly data for 30/90 days
      const weeks = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24 * 7));
      for (let i = 0; i < weeks; i++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(weekStart.getDate() + (i * 7));
        weekStart.setHours(0, 0, 0, 0);
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);
        
        const count = filteredApplications.filter(app => {
          const appDate = new Date(app.created_at);
          return appDate >= weekStart && appDate < weekEnd;
        }).length;
        
        chartData.push({
          label: `Week ${i + 1}`,
          value: count,
        });
      }
    }

    return {
      success: true,
      data: chartData,
      error: null,
    };
  } catch (error) {
    console.error('Get applications chart data error:', error);
    return {
      success: false,
      data: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get views trend chart data
 * @param {string} companyUserId - Company user ID
 * @param {string} timeRange - Time range ('7d', '30d', '90d', '1y')
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getViewsChartData = async (companyUserId, timeRange = '30d') => {
  try {
    const postsResult = await getPosts(companyUserId, 'job', null);
    if (!postsResult.success) {
      return {
        success: false,
        data: null,
        error: postsResult.error,
      };
    }

    const allJobPosts = postsResult.posts || [];
    
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    // Group by week
    const weeks = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24 * 7));
    const chartData = [];
    
    for (let i = 0; i < weeks; i++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(weekStart.getDate() + (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      
      // Get views for posts created in this week
      const weekViews = allJobPosts
        .filter(post => {
          const postDate = new Date(post.created_at);
          return postDate >= weekStart && postDate < weekEnd;
        })
        .reduce((sum, post) => sum + (post.views || 0), 0);
      
      chartData.push({
        label: `Week ${i + 1}`,
        value: weekViews,
      });
    }

    return {
      success: true,
      data: chartData,
      error: null,
    };
  } catch (error) {
    console.error('Get views chart data error:', error);
    return {
      success: false,
      data: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get job performance data (views per job)
 * @param {string} companyUserId - Company user ID
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getJobPerformanceData = async (companyUserId) => {
  try {
    const postsResult = await getPosts(companyUserId, 'job', null);
    if (!postsResult.success) {
      return {
        success: false,
        data: null,
        error: postsResult.error,
      };
    }

    const allJobPosts = postsResult.posts || [];
    
    // Get top 4 jobs by views
    const topJobs = allJobPosts
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 4)
      .map(post => ({
        label: (post.job_title || post.title || 'Job').substring(0, 10),
        value: post.views || 0,
      }));

    return {
      success: true,
      data: topJobs,
      error: null,
    };
  } catch (error) {
    console.error('Get job performance data error:', error);
    return {
      success: false,
      data: null,
      error: 'An unexpected error occurred.',
    };
  }
};
