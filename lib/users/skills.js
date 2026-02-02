// lib/users/skills.js - Skills management service (Clean Architecture)
import { supabase } from '../../utils/supabase';

/**
 * Get user skills
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, skills: array|null, error: string|null}>}
 */
export const getUserSkills = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('skills')
      .select('id, skill_name, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return {
        success: false,
        skills: null,
        error: error.message,
      };
    }

    return {
      success: true,
      skills: data || [],
      error: null,
    };
  } catch (error) {
    console.error('Get user skills error:', error);
    return {
      success: false,
      skills: null,
      error: 'An unexpected error occurred.',
    };
  }
};

/**
 * Add a skill to user
 * @param {string} userId - User ID
 * @param {string} skillName - Skill name
 * @returns {Promise<{success: boolean, skill: object|null, error: string|null}>}
 */
export const addUserSkill = async (userId, skillName) => {
  try {
    if (!skillName || !skillName.trim()) {
      return {
        success: false,
        skill: null,
        error: 'Skill name is required',
      };
    }

    const { data, error } = await supabase
      .from('skills')
      .insert({
        user_id: userId,
        skill_name: skillName.trim(),
      })
      .select()
      .single();

    if (error) {
      // Check if it's a unique constraint violation
      if (error.code === '23505') {
        return {
          success: false,
          skill: null,
          error: 'This skill already exists',
        };
      }
      return {
        success: false,
        skill: null,
        error: error.message,
      };
    }

    return {
      success: true,
      skill: data,
      error: null,
    };
  } catch (error) {
    console.error('Add user skill error:', error);
    return {
      success: false,
      skill: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Remove a skill from user
 * @param {string} skillId - Skill ID
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const removeUserSkill = async (skillId) => {
  try {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', skillId);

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
    console.error('Remove user skill error:', error);
    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};

/**
 * Update a skill name
 * @param {string} skillId - Skill ID
 * @param {string} newSkillName - New skill name
 * @returns {Promise<{success: boolean, skill: object|null, error: string|null}>}
 */
export const updateUserSkill = async (skillId, newSkillName) => {
  try {
    if (!newSkillName || !newSkillName.trim()) {
      return {
        success: false,
        skill: null,
        error: 'Skill name is required',
      };
    }

    const { data, error } = await supabase
      .from('skills')
      .update({ skill_name: newSkillName.trim() })
      .eq('id', skillId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        skill: null,
        error: error.message,
      };
    }

    return {
      success: true,
      skill: data,
      error: null,
    };
  } catch (error) {
    console.error('Update user skill error:', error);
    return {
      success: false,
      skill: null,
      error: 'An unexpected error occurred. Please try again.',
    };
  }
};
