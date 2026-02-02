// PostScreen.js - Screen for creating posts
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { createPost } from '../lib/users/posts';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PostScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showSuccess, showError } = useToast();

  const [postTitle, setPostTitle] = useState('');
  const [postType, setPostType] = useState('job'); // 'job' or 'update'
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [postContent, setPostContent] = useState('');

  const handlePostTypeChange = (type) => {
    setPostType(type);
    // Clear fields when switching types
    setPostTitle('');
    setJobTitle('');
    setJobDescription('');
    setJobLocation('');
    setJobSalary('');
    setJobRequirements('');
    setPostContent('');
  };

  const handleSubmit = async () => {
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      showError('User not found. Please login again.');
      return;
    }

    if (postType === 'job') {
      if (!postTitle || !jobTitle || !jobDescription || !jobLocation) {
        showError('Please fill in all required fields');
        return;
      }

      const postData = {
        post_type: 'job',
        title: postTitle.trim(),
        job_title: jobTitle.trim(),
        job_description: jobDescription.trim(),
        job_location: jobLocation.trim(),
        job_salary: jobSalary.trim() || null,
        job_requirements: jobRequirements.trim() || null,
      };

      const result = await createPost(userId, postData);
      if (result.success) {
        showSuccess('Job post created successfully!');
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        showError(result.error);
      }
    } else {
      if (!postTitle || !postContent) {
        showError('Please fill in all required fields');
        return;
      }

      const postData = {
        post_type: 'update',
        title: postTitle.trim(),
        content: postContent.trim(),
      };

      const result = await createPost(userId, postData);
      if (result.success) {
        showSuccess('Post created successfully!');
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        showError(result.error);
      }
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>
            Create Post
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Post Type Selection */}
          <View style={styles.postTypeContainer}>
            <TouchableOpacity
              style={[
                styles.postTypeButton,
                postType === 'job' && {
                  backgroundColor: themeColors.primary,
                },
                postType !== 'job' && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => handlePostTypeChange('job')}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="work"
                size={20}
                color={postType === 'job' ? themeColors.textInverse : themeColors.text}
              />
              <Text
                style={[
                  styles.postTypeText,
                  {
                    color: postType === 'job' ? themeColors.textInverse : themeColors.text,
                  },
                ]}
              >
                Job Posting
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.postTypeButton,
                postType === 'update' && {
                  backgroundColor: themeColors.primary,
                },
                postType !== 'update' && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => handlePostTypeChange('update')}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="post-add"
                size={20}
                color={postType === 'update' ? themeColors.textInverse : themeColors.text}
              />
              <Text
                style={[
                  styles.postTypeText,
                  {
                    color: postType === 'update' ? themeColors.textInverse : themeColors.text,
                  },
                ]}
              >
                Company Update
              </Text>
            </TouchableOpacity>
          </View>

          {/* Post Title */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Post Title <Text style={{ color: themeColors.error }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  color: themeColors.text,
                },
              ]}
              placeholder="Enter post title"
              placeholderTextColor={themeColors.textTertiary}
              value={postTitle}
              onChangeText={setPostTitle}
            />
          </View>

          {postType === 'job' ? (
            <>
              {/* Job Title */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Job Title <Text style={{ color: themeColors.error }}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="e.g., Senior Software Engineer"
                  placeholderTextColor={themeColors.textTertiary}
                  value={jobTitle}
                  onChangeText={setJobTitle}
                />
              </View>

              {/* Job Description */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Job Description <Text style={{ color: themeColors.error }}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="Describe the job role, responsibilities, and what you're looking for..."
                  placeholderTextColor={themeColors.textTertiary}
                  value={jobDescription}
                  onChangeText={setJobDescription}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
                <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
                  {jobDescription.length}/2000 characters
                </Text>
              </View>

              {/* Job Location */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Location <Text style={{ color: themeColors.error }}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="e.g., New York, NY or Remote"
                  placeholderTextColor={themeColors.textTertiary}
                  value={jobLocation}
                  onChangeText={setJobLocation}
                />
              </View>

              {/* Job Salary */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>Salary</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="e.g., $80,000 - $120,000"
                  placeholderTextColor={themeColors.textTertiary}
                  value={jobSalary}
                  onChangeText={setJobSalary}
                />
              </View>

              {/* Job Requirements */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Requirements
                </Text>
                <TextInput
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="List the required skills, experience, education, etc..."
                  placeholderTextColor={themeColors.textTertiary}
                  value={jobRequirements}
                  onChangeText={setJobRequirements}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </>
          ) : (
            <>
              {/* Post Content */}
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Post Content <Text style={{ color: themeColors.error }}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="Share your company updates, news, or announcements..."
                  placeholderTextColor={themeColors.textTertiary}
                  value={postContent}
                  onChangeText={setPostContent}
                  multiline
                  numberOfLines={8}
                  textAlignVertical="top"
                />
                <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
                  {postContent.length}/2000 characters
                </Text>
              </View>
            </>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: themeColors.primary }]}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <MaterialIcons name="check" size={20} color={themeColors.textInverse} />
            <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
              {postType === 'job' ? 'Post Job' : 'Publish Post'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    zIndex: 5,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 20,
    paddingHorizontal: 20,
    zIndex: 5,
  },
  postTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  postTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  postTypeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  textArea: {
    minHeight: 120,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  charCount: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
