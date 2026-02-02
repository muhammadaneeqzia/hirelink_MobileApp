// JobSeekerDetailsScreen.js - Job seeker details form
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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Corner Bubble Component
const CornerBubble = ({ corner, size, color }) => {
  const positions = {
    topLeft: { top: -size / 2, left: -size / 2 },
    topRight: { top: -size / 2, right: -size / 2 },
    bottomLeft: { bottom: -size / 2, left: -size / 2 },
    bottomRight: { bottom: -size / 2, right: -size / 2 },
  };

  return (
    <View
      style={[
        styles.bubble,
        {
          ...positions[corner],
          width: size,
          height: size,
          backgroundColor: color,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 10,
          elevation: 10,
        },
      ]}
    />
  );
};

export default function JobSeekerDetailsScreen({ navigation }) {
  const { themeColors } = useTheme();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [currentPosition, setCurrentPosition] = useState('');
  const [experience, setExperience] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [bio, setBio] = useState('');
  const [resumeUploaded, setResumeUploaded] = useState(false);

  const handleUploadResume = () => {
    // TODO: Implement file picker
    Alert.alert(
      'Upload Resume',
      'Choose an option',
      [
        { text: 'Choose File', onPress: () => {
          setResumeUploaded(true);
          Alert.alert('Success', 'Resume uploaded successfully!');
        }},
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleSubmit = () => {
    // if (!fullName || !phone || !skills) {
    //   Alert.alert('Required Fields', 'Please fill in all required fields');
    //   return;
    // }

    const jobSeekerData = {
      fullName,
      phone,
      location,
      currentPosition,
      experience,
      education,
      skills,
      bio,
      resumeUploaded,
    };

    console.log('Job Seeker Details:', jobSeekerData);
    Alert.alert(
      'Success',
      'Profile created successfully!',
      [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Root'),
        },
      ]
    );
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
        {/* Corner Bubbles */}
        <CornerBubble
          corner="topLeft"
          size={120}
          color={themeColors.primaryLight + '30'}
        />
        <CornerBubble
          corner="topRight"
          size={100}
          color={themeColors.accent + '30'}
        />
        <CornerBubble
          corner="bottomLeft"
          size={110}
          color={themeColors.accentSecondary + '30'}
        />
        <CornerBubble
          corner="bottomRight"
          size={130}
          color={themeColors.primary + '30'}
        />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: themeColors.accent + '20' },
              ]}
            >
              <MaterialIcons name="person-search" size={32} color={themeColors.accent} />
            </View>
            <Text style={[styles.title, { color: themeColors.text }]}>
              Job Seeker Profile
            </Text>
            <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
              Complete your profile to find the perfect job
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Full Name <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="Enter your full name"
                placeholderTextColor={themeColors.textTertiary}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>

            {/* Phone */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Phone Number <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="+1 234 567 8900"
                placeholderTextColor={themeColors.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Location */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>Location</Text>
              <View style={styles.inputWithIcon}>
                <MaterialIcons
                  name="location-on"
                  size={20}
                  color={themeColors.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.inputWithIconText,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="City, Country"
                  placeholderTextColor={themeColors.textTertiary}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
            </View>

            {/* Current Position */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Current Position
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
                placeholder="e.g., Software Developer"
                placeholderTextColor={themeColors.textTertiary}
                value={currentPosition}
                onChangeText={setCurrentPosition}
              />
            </View>

            {/* Experience */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Years of Experience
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
                placeholder="e.g., 3 years"
                placeholderTextColor={themeColors.textTertiary}
                value={experience}
                onChangeText={setExperience}
                keyboardType="numeric"
              />
            </View>

            {/* Education */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>Education</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="e.g., Bachelor's in Computer Science"
                placeholderTextColor={themeColors.textTertiary}
                value={education}
                onChangeText={setEducation}
              />
            </View>

            {/* Skills */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Skills <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="e.g., JavaScript, React, Node.js, Python (comma separated)"
                placeholderTextColor={themeColors.textTertiary}
                value={skills}
                onChangeText={setSkills}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
              <Text style={[styles.hint, { color: themeColors.textTertiary }]}>
                Separate skills with commas
              </Text>
            </View>

            {/* Bio */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Professional Summary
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
                placeholder="Tell us about yourself, your career goals, and what you're looking for..."
                placeholderTextColor={themeColors.textTertiary}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
                {bio.length}/500 characters
              </Text>
            </View>

            {/* Resume Upload */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Upload Resume
              </Text>
              <TouchableOpacity
                style={[
                  styles.uploadButton,
                  {
                    backgroundColor: resumeUploaded
                      ? themeColors.success + '20'
                      : themeColors.backgroundSecondary,
                    borderColor: resumeUploaded
                      ? themeColors.success
                      : themeColors.border,
                  },
                ]}
                onPress={handleUploadResume}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={resumeUploaded ? 'check-circle' : 'upload-file'}
                  size={24}
                  color={resumeUploaded ? themeColors.success : themeColors.textSecondary}
                />
                <View style={styles.uploadTextContainer}>
                  <Text
                    style={[
                      styles.uploadText,
                      {
                        color: resumeUploaded
                          ? themeColors.success
                          : themeColors.text,
                      },
                    ]}
                  >
                    {resumeUploaded ? 'Resume Uploaded' : 'Tap to upload resume'}
                  </Text>
                  {!resumeUploaded && (
                    <Text
                      style={[styles.uploadHint, { color: themeColors.textTertiary }]}
                    >
                      PDF, DOC, DOCX (Max 5MB)
                    </Text>
                  )}
                </View>
                {!resumeUploaded && (
                  <MaterialIcons
                    name="chevron-right"
                    size={24}
                    color={themeColors.textSecondary}
                  />
                )}
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: themeColors.accent }]}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <MaterialIcons name="check" size={20} color={themeColors.textInverse} />
              <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
                Complete Profile
              </Text>
            </TouchableOpacity>
          </View>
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
  bubble: {
    position: 'absolute',
    borderRadius: 1000,
    zIndex: 0,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 32,
    zIndex: 5,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    paddingHorizontal: 20,
    zIndex: 5,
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
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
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
  inputIcon: {
    marginRight: 12,
  },
  inputWithIconText: {
    flex: 1,
    fontSize: 16,
    borderWidth: 0,
    padding: 0,
  },
  textArea: {
    minHeight: 100,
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
  hint: {
    fontSize: 12,
    marginTop: 4,
  },
  charCount: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  uploadTextContainer: {
    flex: 1,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  uploadHint: {
    fontSize: 12,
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


