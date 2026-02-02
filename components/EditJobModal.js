// EditJobModal.js - Modal for editing job postings
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import CustomModal from './Modal';

export default function EditJobModal({ visible, onClose, job, onSave }) {
  const { themeColors } = useTheme();

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    salary: '',
    description: '',
    requirements: '',
  });

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.job_title || job.title || '',
        location: job.job_location || job.location || '',
        salary: job.job_salary || job.salary || '',
        description: job.job_description || job.description || '',
        requirements: job.job_requirements || job.requirements || '',
      });
    }
  }, [job]);

  const handleSave = () => {
    if (!formData.title.trim() || !formData.location.trim()) {
      Alert.alert('Required Fields', 'Please fill in title and location');
      return;
    }

    // Map form data to job structure
    const updatedJob = {
      ...job,
      title: formData.title,
      job_title: formData.title,
      location: formData.location,
      job_location: formData.location,
      salary: formData.salary,
      job_salary: formData.salary,
      description: formData.description,
      job_description: formData.description,
      requirements: formData.requirements,
      job_requirements: formData.requirements,
    };

    onSave(updatedJob);
  };

  const InputField = ({ label, value, onChangeText, placeholder, multiline = false, required = false }) => (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, { color: themeColors.text }]}>
        {label} {required && <Text style={{ color: themeColors.error }}>*</Text>}
      </Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.textArea,
          {
            backgroundColor: themeColors.backgroundSecondary,
            borderColor: themeColors.border,
            color: themeColors.text,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={themeColors.textTertiary}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );

  return (
    <CustomModal
      visible={visible}
      onClose={onClose}
      title="Edit Job Posting"
      animationType="slide"
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <InputField
          label="Job Title"
          value={formData.title}
          onChangeText={(text) => setFormData({ ...formData, title: text })}
          placeholder="e.g., Senior Software Engineer"
          required
        />

        <InputField
          label="Location"
          value={formData.location}
          onChangeText={(text) => setFormData({ ...formData, location: text })}
          placeholder="e.g., New York, NY or Remote"
          required
        />

        <InputField
          label="Salary"
          value={formData.salary}
          onChangeText={(text) => setFormData({ ...formData, salary: text })}
          placeholder="e.g., $100k - $150k"
        />

        <InputField
          label="Job Description"
          value={formData.description}
          onChangeText={(text) => setFormData({ ...formData, description: text })}
          placeholder="Describe the job role, responsibilities..."
          multiline
        />

        <InputField
          label="Requirements"
          value={formData.requirements}
          onChangeText={(text) => setFormData({ ...formData, requirements: text })}
          placeholder="List required skills, experience, education..."
          multiline
        />

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              styles.cancelButton,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.buttonText, { color: themeColors.text }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.saveButton, { backgroundColor: themeColors.primary }]}
            onPress={handleSave}
          >
            <MaterialIcons name="check" size={20} color={themeColors.textInverse} />
            <Text style={[styles.buttonText, { color: themeColors.textInverse }]}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </CustomModal>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    maxHeight: 500,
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
    height: 50,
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
    height: 100,
    paddingTop: 12,
    paddingBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cancelButton: {},
  saveButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
