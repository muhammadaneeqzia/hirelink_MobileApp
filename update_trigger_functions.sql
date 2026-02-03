-- Update trigger functions to fix ambiguous column reference error
-- Run these queries in Supabase SQL Editor

-- 1. Update create_application_notification function
CREATE OR REPLACE FUNCTION create_application_notification()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
  applicant_name TEXT;
BEGIN
  -- Get job post owner and title (fixed: using table alias to avoid ambiguity)
  SELECT p.user_id, COALESCE(p.job_title, p.title) INTO job_owner_id, job_title
  FROM posts p
  WHERE p.id = NEW.job_post_id;
  
  -- Get applicant name
  SELECT full_name INTO applicant_name
  FROM users
  WHERE id = NEW.applicant_id;
  
  -- Create notification for job owner
  INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
  VALUES (
    job_owner_id,
    'application',
    'New Application Received',
    COALESCE(applicant_name, 'A job seeker') || ' applied for ' || COALESCE(job_title, 'your job posting'),
    NEW.id,
    'application'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Update create_application_status_notification function
CREATE OR REPLACE FUNCTION create_application_status_notification()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
  applicant_id UUID;
BEGIN
  -- Only create notification if status changed and is not pending
  IF NEW.status != OLD.status AND NEW.status != 'pending' THEN
    -- Get job post owner and title (fixed: using table alias to avoid ambiguity)
    SELECT p.user_id, COALESCE(p.job_title, p.title) INTO job_owner_id, job_title
    FROM posts p
    WHERE p.id = NEW.job_post_id;
    
    -- Get applicant ID
    applicant_id := NEW.applicant_id;
    
    -- Create notification for applicant
    INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
    VALUES (
      applicant_id,
      'application_status',
      'Application ' || INITCAP(NEW.status),
      'Your application for ' || COALESCE(job_title, 'a job') || ' has been ' || NEW.status,
      NEW.id,
      'application'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
