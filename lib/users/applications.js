// lib/users/applications.js - Applications management service (Clean Architecture)
import { supabase } from '../../utils/supabase';
import { createNotification } from './notifications';
import { getUserProfile } from './users';
import {
  expandApplicationStatusFilter,
  getApplicationStatusLabel,
  normalizeApplicationStatus,
} from './applicationStatus';

const VALID_APPLICATION_STATUSES = [
  'submitted',
  'viewed',
  'shortlisted',
  'interview',
  'rejected',
  'pending',
  'reviewed',
  'accepted',
];

const notifyCompanyOfNewApplication = async (application, jobPostId) => {
  const { data: post, error } = await supabase
    .from('posts')
    .select('user_id, job_title, title')
    .eq('id', jobPostId)
    .maybeSingle();

  if (error || !post?.user_id) {
    return;
  }

  await createNotification({
    user_id: post.user_id,
    type: 'application',
    title: 'New application received',
    message: `A candidate applied for ${post.job_title || post.title || 'your job'}.`,
    related_type: 'application',
    related_id: application.id,
  });
};

const notifyApplicantOfStatusChange = async (application, status, jobTitle) => {
  if (!application?.applicant_id) {
    return;
  }

  await createNotification({
    user_id: application.applicant_id,
    type: 'application_status',
    title: 'Application status updated',
    message: `Your application for ${jobTitle || 'a job'} is now ${getApplicationStatusLabel(status)}.`,
    related_type: 'application',
    related_id: application.id,
  });
};

/**
 * Get applications for a company's job posts
 * @param {string} companyUserId - Company user ID
 * @param {string} status - Filter by status (optional)
 * @returns {Promise<{success: boolean, applications: array|null, error: string|null}>}
 */
export const getCompanyApplications = async (companyUserId, status = null) => {
  try {
    // First, get all job post IDs for this company
    const { data: jobPosts, error: postsError } = await supabase
      .from('posts')
      .select('id')
      .eq('user_id', companyUserId)
      .eq('post_type', 'job');

    if (postsError) {
      return {
        success: false,
        applications: null,
        error: postsError.message,
      };
    }

    if (!jobPosts || jobPosts.length === 0) {
      return {
        success: true,
        applications: [],
        error: null,
      };
    }

    const jobPostIds = jobPosts.map(post => post.id);

    // Now get applications for these job posts
    let query = supabase
      .from('applications')
      .select(`
        id,
        job_post_id,
        applicant_id,
        status,
        cover_letter,
        resume_url,
        experience,
        created_at,
        updated_at,
        posts:job_post_id (
          id,
          job_title,
          title,
          user_id
        ),
        applicants:applicant_id (
          id,
          full_name,
          email,
          phone,
          profileImg_Url,
          cv_Url
        )
      `)
      .in('job_post_id', jobPostIds)
      .order('created_at', { ascending: false });

    if (status) {
      const statuses = expandApplicationStatusFilter(status);
      if (statuses?.length) {
        query = query.in('status', statuses);
      }
    }

    const { data, error } = await query;

    if (error) {
      return {
        success: false,
        applications: null,
        error: error.message,
      };
    }

    return {
      success: true,
      applications: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get company applications error:', error);
    return {
      success: false,
      applications: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get applications for a specific job post
 * @param {string} jobPostId - Job post ID
 * @param {string} status - Filter by status (optional)
 * @returns {Promise<{success: boolean, applications: array|null, error: string|null}>}
 */
export const getJobApplications = async (jobPostId, status = null) => {
  try {
    let query = supabase
      .from('applications')
      .select(`
        id,
        job_post_id,
        applicant_id,
        status,
        cover_letter,
        resume_url,
        experience,
        created_at,
        updated_at,
        applicants:applicant_id (
          id,
          full_name,
          email,
          phone,
          profileImg_Url,
          cv_Url
        )
      `)
      .eq('job_post_id', jobPostId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      return {
        success: false,
        applications: null,
        error: error.message,
      };
    }

    return {
      success: true,
      applications: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get job applications error:', error);
    return {
      success: false,
      applications: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Get user's own applications (for job seekers)
 * @param {string} applicantId - Applicant user ID
 * @param {string} status - Filter by status (optional)
 * @returns {Promise<{success: boolean, applications: array|null, error: string|null}>}
 */
export const getUserApplications = async (applicantId, status = null) => {
  try {
    let query = supabase
      .from('applications')
      .select(`
        id,
        job_post_id,
        applicant_id,
        status,
        cover_letter,
        resume_url,
        experience,
        created_at,
        updated_at,
        posts:job_post_id (
          id,
          job_title,
          title,
          job_location,
          job_salary,
          users:user_id (
            id,
            full_name,
            profileImg_Url
          )
        )
      `)
      .eq('applicant_id', applicantId)
      .order('created_at', { ascending: false });

    if (status) {
      const statuses = expandApplicationStatusFilter(status);
      if (statuses?.length) {
        query = query.in('status', statuses);
      }
    }

    const { data, error } = await query;

    if (error) {
      return {
        success: false,
        applications: null,
        error: error.message,
      };
    }

    return {
      success: true,
      applications: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get user applications error:', error);
    return {
      success: false,
      applications: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Create a new application
 * @param {string} applicantId - Applicant user ID
 * @param {string} jobPostId - Job post ID
 * @param {object} applicationData - Application data
 * @returns {Promise<{success: boolean, application: object|null, error: string|null}>}
 */
export const createApplication = async (applicantId, jobPostId, applicationData) => {
  try {
    const { cover_letter, resume_url, experience } = applicationData;

    const { data, error } = await supabase
      .from('applications')
      .insert({
        applicant_id: applicantId,
        job_post_id: jobPostId,
        cover_letter: cover_letter || null,
        resume_url: resume_url || null,
        experience: experience || null,
        status: 'submitted',
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        application: null,
        error: error.message,
      };
    }

    await notifyCompanyOfNewApplication(data, jobPostId);

    return {
      success: true,
      application: data,
      error: null,
    };
  } catch (error) {
    console.error('Create application error:', error);
    return {
      success: false,
      application: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Update application status
 * @param {string} applicationId - Application ID
 * @param {string} status - New status
 * @returns {Promise<{success: boolean, application: object|null, error: string|null}>}
 */
export const oneClickApplyWithStoredResume = async (applicantId, jobPostId) => {
  try {
    const existingApplication = await checkApplicationExists(applicantId, jobPostId);
    if (existingApplication.success && existingApplication.hasApplied) {
      return {
        success: false,
        application: existingApplication.application,
        error: 'You have already applied for this job.',
      };
    }

    const profileResult = await getUserProfile(applicantId);
    if (!profileResult.success || !profileResult.user) {
      return {
        success: false,
        application: null,
        error: 'Please complete your profile before applying.',
      };
    }

    if (!profileResult.user.cv_Url) {
      return {
        success: false,
        application: null,
        error: 'Add a resume to your profile to use one-click apply.',
      };
    }

    return createApplication(applicantId, jobPostId, {
      cover_letter: 'Applied instantly using the resume saved on my profile.',
      resume_url: profileResult.user.cv_Url,
      experience: profileResult.user.about || null,
    });
  } catch (error) {
    console.error('One-click apply error:', error);
    return {
      success: false,
      application: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

export const markApplicationViewed = async (applicationId) => {
  try {
    const { data: application, error } = await supabase
      .from('applications')
      .select(`
        id,
        status,
        applicant_id,
        posts:job_post_id (
          job_title,
          title
        )
      `)
      .eq('id', applicationId)
      .maybeSingle();

    if (error || !application) {
      return {
        success: false,
        application: null,
        error: error?.message || 'Application not found',
      };
    }

    const normalizedStatus = normalizeApplicationStatus(application.status);
    if (normalizedStatus !== 'submitted') {
      return {
        success: true,
        application,
        error: null,
      };
    }

    return updateApplicationStatus(applicationId, 'viewed');
  } catch (error) {
    console.error('Mark application viewed error:', error);
    return {
      success: false,
      application: null,
      error: 'Failed to mark application as viewed.',
    };
  }
};

export const updateApplicationStatus = async (
  applicationId,
  status,
  options = {}
) => {
  try {
    if (!VALID_APPLICATION_STATUSES.includes(status)) {
      return {
        success: false,
        application: null,
        error: 'Invalid status',
      };
    }

    const { data, error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', applicationId)
      .select(`
        *,
        posts:job_post_id (
          job_title,
          title
        )
      `)
      .single();

    if (error) {
      return {
        success: false,
        application: null,
        error: error.message,
      };
    }

    if (!options.skipNotification) {
      const jobTitle = data.posts?.job_title || data.posts?.title || 'a job';
      await notifyApplicantOfStatusChange(data, status, jobTitle);
    }

    return {
      success: true,
      application: data,
      error: null,
    };
  } catch (error) {
    console.error('Update application status error:', error);
    return {
      success: false,
      application: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Check if user has already applied to a job
 * @param {string} applicantId - Applicant user ID
 * @param {string} jobPostId - Job post ID
 * @returns {Promise<{success: boolean, hasApplied: boolean, application: object|null, error: string|null}>}
 */
export const checkApplicationExists = async (applicantId, jobPostId) => {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('applicant_id', applicantId)
      .eq('job_post_id', jobPostId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      return {
        success: false,
        hasApplied: false,
        application: null,
        error: error.message,
      };
    }

    return {
      success: true,
      hasApplied: !!data,
      application: data || null,
      error: null,
    };
  } catch (error) {
    console.error('Check application exists error:', error);
    return {
      success: false,
      hasApplied: false,
      application: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Delete an application
 * @param {string} applicationId - Application ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const deleteApplication = async (applicationId) => {
  try {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', applicationId);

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
    console.error('Delete application error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};
