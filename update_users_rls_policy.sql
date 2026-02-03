-- Update RLS policy on users table to allow companies to view applicant profiles
-- when they have applications for their job posts

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Users can view own profile" ON users;


-- Create new policy that allows:
-- 1. Users to view their own profile
-- 2. Companies to view applicant profiles if they have applications for their job posts
-- 3. Job seekers to view company profiles of jobs they applied to
CREATE POLICY "Users can view own profile or related profiles" ON users
  FOR SELECT USING (
    -- Users can view their own profile
    auth.uid() = id
    OR
    -- Companies can view applicant profiles if they have job posts with applications from that applicant
    EXISTS (
      SELECT 1 
      FROM posts p
      INNER JOIN applications a ON a.job_post_id = p.id
      WHERE p.user_id = auth.uid() 
        AND a.applicant_id = users.id
    )
    OR
    -- Job seekers can view company profiles if they have applied to their job posts
    EXISTS (
      SELECT 1 
      FROM applications a
      INNER JOIN posts p ON p.id = a.job_post_id
      WHERE a.applicant_id = auth.uid()
        AND p.user_id = users.id
        AND users.user_type = 'company'
    )
  );
