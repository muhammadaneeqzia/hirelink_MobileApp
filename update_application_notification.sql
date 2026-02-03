-- Update application status notification function to send better notifications
-- Especially for accepted applications

CREATE OR REPLACE FUNCTION create_application_status_notification()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
  applicant_id UUID;
  company_name TEXT;
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  -- Only create notification if status changed and is not pending
  IF NEW.status != OLD.status AND NEW.status != 'pending' THEN
    -- Get job post owner, title, and company name
    SELECT p.user_id, COALESCE(p.job_title, p.title), u.full_name 
    INTO job_owner_id, job_title, company_name
    FROM posts p
    LEFT JOIN users u ON u.id = p.user_id
    WHERE p.id = NEW.job_post_id;
    
    -- Get applicant ID
    applicant_id := NEW.applicant_id;
    
    -- Create different messages based on status
    IF NEW.status = 'accepted' THEN
      notification_title := '🎉 Application Accepted!';
      notification_message := 'Congratulations! Your application for ' || 
        COALESCE(job_title, 'the position') || 
        CASE 
          WHEN company_name IS NOT NULL THEN ' at ' || company_name 
          ELSE '' 
        END || 
        ' has been accepted. The company will contact you soon with next steps.';
    ELSIF NEW.status = 'rejected' THEN
      notification_title := 'Application Update';
      notification_message := 'Your application for ' || 
        COALESCE(job_title, 'a job') || 
        CASE 
          WHEN company_name IS NOT NULL THEN ' at ' || company_name 
          ELSE '' 
        END || 
        ' was not selected. Keep applying to other opportunities!';
    ELSIF NEW.status = 'reviewed' THEN
      notification_title := 'Application Under Review';
      notification_message := 'Your application for ' || 
        COALESCE(job_title, 'a job') || 
        CASE 
          WHEN company_name IS NOT NULL THEN ' at ' || company_name 
          ELSE '' 
        END || 
        ' is now under review. We will update you soon.';
    ELSE
      notification_title := 'Application ' || INITCAP(NEW.status);
      notification_message := 'Your application for ' || 
        COALESCE(job_title, 'a job') || 
        ' has been updated to ' || NEW.status || '.';
    END IF;
    
    -- Create notification for applicant
    INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
    VALUES (
      applicant_id,
      'application_status',
      notification_title,
      notification_message,
      NEW.id,
      'application'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
