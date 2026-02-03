-- Users table schema for HireLink
-- This table stores user profile information
-- Authentication is handled by Supabase Auth (auth.users table)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  profileImg_Url TEXT,
  bannerImg_Url TEXT,
  about TEXT,
  phone TEXT,
  cv_Url TEXT,
  -- Company specific fields
  location TEXT,
  website TEXT,
  industry TEXT,
  company_size TEXT,
  founded TEXT,
  user_type TEXT CHECK (user_type IN ('company', 'jobSeeker')) DEFAULT 'jobSeeker',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Policy: Users can update their own data
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Policy: Users can insert their own data
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Create index on user_type for filtering
CREATE INDEX IF NOT EXISTS idx_users_user_type ON users(user_type);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_users_updated_at 
  BEFORE UPDATE ON users 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create user profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, user_type)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'user_type', 'jobSeeker')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on auth.users insert
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Migration: Add bannerImg_Url column if it doesn't exist
-- Run this if you already have a users table without bannerImg_Url
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'bannerImg_Url'
  ) THEN
    ALTER TABLE users ADD COLUMN bannerImg_Url TEXT;
  END IF;
END $$;

-- Migration: Add about column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'about'
  ) THEN
    ALTER TABLE users ADD COLUMN about TEXT;
  END IF;
END $$;

-- Migration: Add phone column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'phone'
  ) THEN
    ALTER TABLE users ADD COLUMN phone TEXT;
  END IF;
END $$;

-- Migration: Add cv_Url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'cv_Url'
  ) THEN
    ALTER TABLE users ADD COLUMN cv_Url TEXT;
  END IF;
END $$;

-- Migration: Add company specific columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'location'
  ) THEN
    ALTER TABLE users ADD COLUMN location TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'website'
  ) THEN
    ALTER TABLE users ADD COLUMN website TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'industry'
  ) THEN
    ALTER TABLE users ADD COLUMN industry TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'company_size'
  ) THEN
    ALTER TABLE users ADD COLUMN company_size TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'founded'
  ) THEN
    ALTER TABLE users ADD COLUMN founded TEXT;
  END IF;
END $$;

-- Skills table - Stores user skills
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_user_skill UNIQUE (user_id, skill_name)
);

-- Enable Row Level Security for skills
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view all skills
CREATE POLICY "Anyone can view skills" ON skills
  FOR SELECT USING (true);

-- Policy: Users can insert their own skills
CREATE POLICY "Users can insert own skills" ON skills
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own skills
CREATE POLICY "Users can update own skills" ON skills
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Users can delete their own skills
CREATE POLICY "Users can delete own skills" ON skills
  FOR DELETE USING (auth.uid() = user_id);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_skills_user_id ON skills(user_id);

-- Create index on skill_name for search
CREATE INDEX IF NOT EXISTS idx_skills_skill_name ON skills(skill_name);

-- Posts table - Stores user posts (job posts, company updates, job seeker posts)
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_type TEXT CHECK (post_type IN ('job', 'update', 'post')) NOT NULL,
  title TEXT,
  content TEXT,
  image_url TEXT,
  video_url TEXT,
  -- Job specific fields (only for post_type = 'job')
  job_title TEXT,
  job_description TEXT,
  job_location TEXT,
  job_salary TEXT,
  job_requirements TEXT,
  -- Engagement metrics
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  -- Status for job posts (active/inactive)
  status TEXT CHECK (status IN ('active', 'inactive')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for posts
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view posts
CREATE POLICY "Anyone can view posts" ON posts
  FOR SELECT USING (true);

-- Policy: Users can insert their own posts
CREATE POLICY "Users can insert own posts" ON posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own posts
CREATE POLICY "Users can update own posts" ON posts
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Users can delete their own posts
CREATE POLICY "Users can delete own posts" ON posts
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for posts
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_post_type ON posts(post_type);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);

-- Migration: Add status column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'posts' AND column_name = 'status'
  ) THEN
    ALTER TABLE posts ADD COLUMN status TEXT CHECK (status IN ('active', 'inactive')) DEFAULT 'active';
    CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
  END IF;
END $$;

-- Trigger to automatically update updated_at for posts
CREATE TRIGGER update_posts_updated_at 
  BEFORE UPDATE ON posts 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Applications table - Stores job applications
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'reviewed', 'accepted', 'rejected')) DEFAULT 'pending',
  cover_letter TEXT,
  resume_url TEXT,
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_application UNIQUE (job_post_id, applicant_id) -- User can only apply once per job
);

-- Enable Row Level Security for applications
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view applications for their job posts (companies) or their own applications (job seekers)
CREATE POLICY "Users can view relevant applications" ON applications
  FOR SELECT USING (
    auth.uid() = applicant_id OR 
    auth.uid() IN (SELECT user_id FROM posts WHERE id = applications.job_post_id)
  );

-- Policy: Job seekers can insert their own applications
CREATE POLICY "Users can insert own applications" ON applications
  FOR INSERT WITH CHECK (auth.uid() = applicant_id);

-- Policy: Companies can update applications for their job posts
CREATE POLICY "Companies can update applications" ON applications
  FOR UPDATE USING (
    auth.uid() IN (SELECT user_id FROM posts WHERE id = applications.job_post_id)
  );

-- Policy: Users can delete their own applications
CREATE POLICY "Users can delete own applications" ON applications
  FOR DELETE USING (auth.uid() = applicant_id);

-- Create indexes for applications
CREATE INDEX IF NOT EXISTS idx_applications_job_post_id ON applications(job_post_id);
CREATE INDEX IF NOT EXISTS idx_applications_applicant_id ON applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);

-- Trigger to automatically update updated_at for applications
CREATE TRIGGER update_applications_updated_at 
  BEFORE UPDATE ON applications 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Notifications table - Stores notifications for users
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('application', 'application_status', 'message', 'job_update', 'system')) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_id UUID, -- ID of related entity (e.g., application_id, post_id)
  related_type TEXT, -- Type of related entity ('application', 'post', etc.)
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: System can insert notifications
CREATE POLICY "System can insert notifications" ON notifications
  FOR INSERT WITH CHECK (true);

-- Create indexes for notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Function to create notification when application is created
CREATE OR REPLACE FUNCTION create_application_notification()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
  applicant_name TEXT;
BEGIN
  -- Get job post owner and title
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

-- Trigger to create notification on application insert
CREATE TRIGGER on_application_created
  AFTER INSERT ON applications
  FOR EACH ROW
  EXECUTE FUNCTION create_application_notification();

-- Function to create notification when application status is updated
CREATE OR REPLACE FUNCTION create_application_status_notification()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
  applicant_id UUID;
BEGIN
  -- Only create notification if status changed and is not pending
  IF NEW.status != OLD.status AND NEW.status != 'pending' THEN
    -- Get job post owner and title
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

-- Trigger to create notification on application status update
CREATE TRIGGER on_application_status_updated
  AFTER UPDATE ON applications
  FOR EACH ROW
  EXECUTE FUNCTION create_application_status_notification();

-- Saved Jobs table - Stores jobs saved by job seekers
CREATE TABLE IF NOT EXISTS saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_saved_job UNIQUE (user_id, job_post_id) -- User can only save a job once
);

-- Enable Row Level Security for saved_jobs
ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own saved jobs
CREATE POLICY "Users can view own saved jobs" ON saved_jobs
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own saved jobs
CREATE POLICY "Users can insert own saved jobs" ON saved_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own saved jobs
CREATE POLICY "Users can delete own saved jobs" ON saved_jobs
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for saved_jobs
CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_id ON saved_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_jobs_job_post_id ON saved_jobs(job_post_id);
CREATE INDEX IF NOT EXISTS idx_saved_jobs_created_at ON saved_jobs(created_at DESC);
