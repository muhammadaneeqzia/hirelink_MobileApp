// CompanyDetailsScreen.js - Company details form for employers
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

export default function CompanyDetailsScreen({ navigation }) {
  const { themeColors } = useTheme();

  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyState, setCompanyState] = useState('');
  const [companyCountry, setCompanyCountry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [industry, setIndustry] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');

  const handleSubmit = () => {
    // if (!companyName || !companyEmail || !companyPhone) {
    //   Alert.alert('Required Fields', 'Please fill in all required fields');
    //   return;
    // }

    const companyData = {
      companyName,
      companyEmail,
      companyPhone,
      companyWebsite,
      companyAddress,
      companyCity,
      companyState,
      companyCountry,
      companySize,
      industry,
      companyDescription,
    };

    console.log('Company Details:', companyData);
    Alert.alert(
      'Success',
      'Company details saved successfully!',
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
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <MaterialIcons name="business" size={32} color={themeColors.primary} />
            </View>
            <Text style={[styles.title, { color: themeColors.text }]}>
              Company Details
            </Text>
            <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
              Tell us about your company to get started
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Company Name */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Name <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="Enter company name"
                placeholderTextColor={themeColors.textTertiary}
                value={companyName}
                onChangeText={setCompanyName}
              />
            </View>

            {/* Company Email */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Email <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="company@example.com"
                placeholderTextColor={themeColors.textTertiary}
                value={companyEmail}
                onChangeText={setCompanyEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Company Phone */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Phone <Text style={{ color: themeColors.error }}>*</Text>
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
                value={companyPhone}
                onChangeText={setCompanyPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Company Website */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Website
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
                placeholder="https://www.company.com"
                placeholderTextColor={themeColors.textTertiary}
                value={companyWebsite}
                onChangeText={setCompanyWebsite}
                keyboardType="url"
                autoCapitalize="none"
              />
            </View>

            {/* Address */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Address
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
                placeholder="Street address"
                placeholderTextColor={themeColors.textTertiary}
                value={companyAddress}
                onChangeText={setCompanyAddress}
              />
            </View>

            {/* City, State, Country Row */}
            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <Text style={[styles.label, { color: themeColors.text }]}>City</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="City"
                  placeholderTextColor={themeColors.textTertiary}
                  value={companyCity}
                  onChangeText={setCompanyCity}
                />
              </View>
              <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
                <Text style={[styles.label, { color: themeColors.text }]}>State</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                      color: themeColors.text,
                    },
                  ]}
                  placeholder="State"
                  placeholderTextColor={themeColors.textTertiary}
                  value={companyState}
                  onChangeText={setCompanyState}
                />
              </View>
            </View>

            {/* Country */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>Country</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="Country"
                placeholderTextColor={themeColors.textTertiary}
                value={companyCountry}
                onChangeText={setCompanyCountry}
              />
            </View>

            {/* Company Size */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Size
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
                placeholder="e.g., 1-10, 11-50, 51-200, 201-500, 500+"
                placeholderTextColor={themeColors.textTertiary}
                value={companySize}
                onChangeText={setCompanySize}
              />
            </View>

            {/* Industry */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>Industry</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="e.g., Technology, Finance, Healthcare"
                placeholderTextColor={themeColors.textTertiary}
                value={industry}
                onChangeText={setIndustry}
              />
            </View>

            {/* Company Description */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Company Description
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
                placeholder="Tell us about your company..."
                placeholderTextColor={themeColors.textTertiary}
                value={companyDescription}
                onChangeText={setCompanyDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
                {companyDescription.length}/500 characters
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: themeColors.primary }]}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <MaterialIcons name="check" size={20} color={themeColors.textInverse} />
              <Text style={[styles.submitButtonText, { color: themeColors.textInverse }]}>
                Save & Continue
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
  row: {
    flexDirection: 'row',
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


