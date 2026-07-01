import { supabase } from '../../utils/supabase';
import { createNotification } from './notifications';
import { updateApplicationStatus } from './applications';

const formatInterviewDate = (value) => {
  if (!value) {
    return 'the scheduled time';
  }

  return new Date(value).toLocaleString();
};

export const getInterviewByApplication = async (applicationId) => {
  try {
    const { data, error } = await supabase
      .from('interviews')
      .select('*')
      .eq('application_id', applicationId)
      .order('scheduled_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return { success: false, interview: null, error: error.message };
    }

    return { success: true, interview: data || null, error: null };
  } catch (error) {
    console.error('Get interview by application error:', error);
    return { success: false, interview: null, error: 'Failed to load interview.' };
  }
};

export const getApplicantInterviews = async (applicantId) => {
  try {
    const { data, error } = await supabase
      .from('interviews')
      .select(`
        *,
        applications:application_id (
          id,
          status,
          posts:job_post_id (
            id,
            job_title,
            title,
            users:user_id (
              id,
              full_name
            )
          )
        )
      `)
      .eq('applicant_id', applicantId)
      .order('scheduled_at', { ascending: true });

    if (error) {
      return { success: false, interviews: null, error: error.message };
    }

    return { success: true, interviews: data || [], error: null };
  } catch (error) {
    console.error('Get applicant interviews error:', error);
    return { success: false, interviews: null, error: 'Failed to load interviews.' };
  }
};

export const scheduleInterview = async ({
  applicationId,
  companyUserId,
  applicantId,
  scheduledAt,
  durationMinutes = 60,
  location = null,
  meetingLink = null,
  notes = null,
  jobTitle = 'the role',
}) => {
  try {
    const { data, error } = await supabase
      .from('interviews')
      .insert({
        application_id: applicationId,
        company_user_id: companyUserId,
        applicant_id: applicantId,
        scheduled_at: scheduledAt,
        duration_minutes: durationMinutes,
        location,
        meeting_link: meetingLink,
        notes,
        status: 'scheduled',
      })
      .select()
      .single();

    if (error) {
      return { success: false, interview: null, error: error.message };
    }

    const statusResult = await updateApplicationStatus(applicationId, 'interview', {
      skipNotification: true,
    });

    if (!statusResult.success) {
      return statusResult;
    }

    await createNotification({
      user_id: applicantId,
      type: 'interview',
      title: 'Interview scheduled',
      message: `Your interview for ${jobTitle} is scheduled for ${formatInterviewDate(scheduledAt)}.`,
      related_type: 'application',
      related_id: applicationId,
    });

    await createNotification({
      user_id: applicantId,
      type: 'application_status',
      title: 'Application moved to interview',
      message: `Your application for ${jobTitle} is now in the interview stage.`,
      related_type: 'application',
      related_id: applicationId,
    });

    return { success: true, interview: data, error: null };
  } catch (error) {
    console.error('Schedule interview error:', error);
    return { success: false, interview: null, error: 'Failed to schedule interview.' };
  }
};

export const buildCalendarUrl = ({ title, scheduledAt, durationMinutes = 60, location, meetingLink, notes }) => {
  const startDate = new Date(scheduledAt);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const formatCalendarDate = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const details = [notes, meetingLink].filter(Boolean).join('\n');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Interview',
    dates: `${formatCalendarDate(startDate)}/${formatCalendarDate(endDate)}`,
    details,
    location: location || meetingLink || '',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
