// lib/utils/profileProgress.js - Profile completion calculation utility

/**
 * Calculate profile completion percentage for job seekers
 * @param {object} userData - User profile data
 * @param {array} skills - User skills array
 * @returns {object} - { percentage: number, completedFields: array, missingFields: array }
 */
export const calculateJobSeekerProgress = (userData, skills = []) => {
  const fields = [
    { key: 'full_name', label: 'Full Name', weight: 15, required: true },
    { key: 'email', label: 'Email', weight: 10, required: true },
    { key: 'profileImg_Url', label: 'Profile Picture', weight: 15, required: false },
    { key: 'bannerImg_Url', label: 'Banner Image', weight: 5, required: false },
    { key: 'about', label: 'About/Bio', weight: 15, required: false },
    { key: 'phone', label: 'Phone Number', weight: 10, required: false },
    { key: 'cv_Url', label: 'Resume/CV', weight: 20, required: false },
    { key: 'skills', label: 'Skills', weight: 10, required: false, isArray: true },
  ];

  let totalWeight = 0;
  let completedWeight = 0;
  const completedFields = [];
  const missingFields = [];

  fields.forEach((field) => {
    totalWeight += field.weight;
    
    let isCompleted = false;
    if (field.isArray) {
      isCompleted = skills && skills.length > 0;
    } else {
      const value = userData[field.key];
      isCompleted = value && value.trim() !== '';
    }

    if (isCompleted) {
      completedWeight += field.weight;
      completedFields.push(field);
    } else {
      missingFields.push(field);
    }
  });

  const percentage = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

  return {
    percentage,
    completedWeight,
    totalWeight,
    completedFields,
    missingFields,
  };
};

/**
 * Calculate profile completion percentage for companies
 * @param {object} userData - Company profile data
 * @returns {object} - { percentage: number, completedFields: array, missingFields: array }
 */
export const calculateCompanyProgress = (userData) => {
  const fields = [
    { key: 'full_name', label: 'Company Name', weight: 20, required: true },
    { key: 'email', label: 'Email', weight: 15, required: true },
    { key: 'profileImg_Url', label: 'Company Logo', weight: 15, required: false },
    { key: 'bannerImg_Url', label: 'Banner Image', weight: 10, required: false },
    { key: 'about', label: 'Company Description', weight: 20, required: false },
    { key: 'phone', label: 'Phone Number', weight: 20, required: false },
  ];

  let totalWeight = 0;
  let completedWeight = 0;
  const completedFields = [];
  const missingFields = [];

  fields.forEach((field) => {
    totalWeight += field.weight;
    
    const value = userData[field.key];
    const isCompleted = value && value.trim() !== '';

    if (isCompleted) {
      completedWeight += field.weight;
      completedFields.push(field);
    } else {
      missingFields.push(field);
    }
  });

  const percentage = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;

  return {
    percentage,
    completedWeight,
    totalWeight,
    completedFields,
    missingFields,
  };
};

/**
 * Get progress color based on percentage
 * @param {number} percentage - Completion percentage
 * @returns {string} - Color hex code
 */
export const getProgressColor = (percentage) => {
  if (percentage >= 80) return '#4CAF50'; // Green
  if (percentage >= 60) return '#FF9800'; // Orange
  if (percentage >= 40) return '#FFC107'; // Amber
  return '#F44336'; // Red
};

/**
 * Get progress message based on percentage
 * @param {number} percentage - Completion percentage
 * @returns {string} - Motivational message
 */
export const getProgressMessage = (percentage) => {
  if (percentage === 100) return 'Perfect! Your profile is complete! 🎉';
  if (percentage >= 80) return 'Almost there! Just a few more details.';
  if (percentage >= 60) return 'Good progress! Keep going! 💪';
  if (percentage >= 40) return 'You\'re on the right track!';
  return 'Complete your profile to get noticed! ✨';
};
