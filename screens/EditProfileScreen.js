// EditProfileScreen.js - Edit user profile screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getCurrentUser, updateUserProfile } from '../lib/users/users';
import { pickImage, pickBannerImage, updateProfileImage, updateBannerImage, pickCV, updateCV } from '../lib/users/profile';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditProfileScreen({ navigation, route }) {
  const { themeColors } = useTheme();
  const { showSuccess, showError } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [about, setAbout] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [cvUrl, setCvUrl] = useState(null);
  const [cvName, setCvName] = useState(null);
  const [profileImageUri, setProfileImageUri] = useState(null); // Local URI for new image
  const [bannerImageUri, setBannerImageUri] = useState(null); // Local URI for new banner
  const [cvFileUri, setCvFileUri] = useState(null); // Local URI for new CV
  const [cvMimeType, setCvMimeType] = useState(null);
  const [uploadingCV, setUploadingCV] = useState(false);
  
  // Company-specific fields
  const [userType, setUserType] = useState('jobSeeker');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [founded, setFounded] = useState('');

  // Load user data on mount
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const storedUserId = await AsyncStorage.getItem('userId');
      if (!storedUserId) {
        showError('User not found. Please login again.');
        navigation.goBack();
        return;
      }

      setUserId(storedUserId);
      const result = await getCurrentUser();
      
      if (result.success && result.user) {
        setName(result.user.fullName || '');
        setEmail(result.user.email || '');
        setPhone(result.user.phone || '');
        setAbout(result.user.about || '');
        setProfileImage(result.user.profileImgUrl);
        setBannerImage(result.user.bannerImgUrl);
        setCvUrl(result.user.cvUrl || null);
        setUserType(result.user.userType || 'jobSeeker');
        
        // Company-specific fields
        if (result.user.userType === 'company') {
          setLocation(result.user.location || '');
          setWebsite(result.user.website || '');
          setIndustry(result.user.industry || '');
          setCompanySize(result.user.companySize || '');
          setFounded(result.user.founded || '');
        }
      } else {
        showError('Failed to load profile data');
      }
    } catch (error) {
      console.error('Load user data error:', error);
      showError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showError('Please enter your full name');
      return;
    }

    if (!email.trim()) {
      showError('Please enter your email');
      return;
    }

    setSaving(true);
    try {
      // Upload profile image if changed
      let profileImgUrl = profileImage;
      if (profileImageUri) {
        const uploadResult = await updateProfileImage(userId, profileImageUri);
        if (uploadResult.success) {
          profileImgUrl = uploadResult.url;
        } else {
          showError(uploadResult.error);
          setSaving(false);
          return;
        }
      }

      // Upload banner image if changed
      let bannerImgUrl = bannerImage;
      if (bannerImageUri) {
        const uploadResult = await updateBannerImage(userId, bannerImageUri);
        if (uploadResult.success) {
          bannerImgUrl = uploadResult.url;
        } else {
          showError(uploadResult.error);
          setSaving(false);
          return;
        }
      }

      // Update user profile
      const updateResult = await updateUserProfile(userId, {
        full_name: name.trim(),
        phone: phone.trim() || null,
        about: about.trim() || null,
        profileImg_Url: profileImgUrl,
        bannerImg_Url: bannerImgUrl,
      });

      if (updateResult.success) {
        showSuccess('Profile updated successfully!');
        setTimeout(() => {
          navigation.goBack();
        }, 1000);
      } else {
        showError(updateResult.error);
      }
    } catch (error) {
      console.error('Save profile error:', error);
      showError('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangeProfileImage = async (source) => {
    const result = await pickImage(source);
    if (result.success) {
      setProfileImageUri(result.uri);
      setProfileImage(result.uri); // Show preview
    } else if (result.error !== 'Image selection cancelled') {
      showError(result.error);
    }
  };

  const handleChangeBannerImage = async (source) => {
    const result = await pickBannerImage(source);
    if (result.success) {
      setBannerImageUri(result.uri);
      setBannerImage(result.uri); // Show preview
    } else if (result.error !== 'Image selection cancelled') {
      showError(result.error);
    }
  };

  const showImagePicker = (type) => {
    // For now, using a simple approach - you can use ActionSheet or Modal
    // Gallery option
    if (type === 'profile') {
      handleChangeProfileImage('gallery');
    } else {
      handleChangeBannerImage('gallery');
    }
  };

  const handleUploadCV = async () => {
    try {
      setUploadingCV(true);
      const result = await pickCV();
      
      if (result.success) {
        setCvFileUri(result.uri);
        setCvMimeType(result.mimeType);
        setCvName(result.name);
        
        // Upload CV immediately
        const uploadResult = await updateCV(userId, result.uri, result.mimeType);
        
        if (uploadResult.success) {
          setCvUrl(uploadResult.url);
          showSuccess('CV uploaded successfully!');
        } else {
          showError(uploadResult.error);
          setCvFileUri(null);
          setCvMimeType(null);
          setCvName(null);
        }
      } else if (result.error !== 'Document selection cancelled') {
        showError(result.error);
      }
    } catch (error) {
      console.error('Upload CV error:', error);
      showError('Failed to upload CV. Please try again.');
    } finally {
      setUploadingCV(false);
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
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={themeColors.primary} />
            <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
              Loading profile...
            </Text>
          </View>
        ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
            {/* Banner Image Section */}
            <View style={styles.bannerSection}>
              {bannerImage ? (
                <Image
                  source={{ uri: bannerImage }}
                  style={styles.bannerImage}
                />
              ) : (
                <View
                  style={[
                    styles.bannerPlaceholder,
                    { backgroundColor: themeColors.backgroundSecondary },
                  ]}
                >
                  <MaterialIcons name="image" size={48} color={themeColors.textTertiary} />
                </View>
              )}
              <TouchableOpacity
                style={[styles.changeBannerButton, { backgroundColor: themeColors.primary }]}
                onPress={() => showImagePicker('banner')}
              >
                <MaterialIcons name="camera-alt" size={20} color={themeColors.textInverse} />
                <Text style={[styles.changeBannerText, { color: themeColors.textInverse }]}>
                  Change Banner
                </Text>
              </TouchableOpacity>
            </View>

          {/* Profile Image Section */}
          <View style={styles.profileImageSection}>
            <View style={styles.profileImageContainer}>
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                />
              ) : (
                <View
                  style={[
                    styles.profileImagePlaceholder,
                    { backgroundColor: themeColors.primary },
                  ]}
                >
                  <Text style={[styles.profileImageText, { color: themeColors.textInverse }]}>
                    {name.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={[
                  styles.changeImageButton,
                  { backgroundColor: themeColors.primary },
                ]}
                  onPress={() => showImagePicker('profile')}
              >
                <MaterialIcons name="camera-alt" size={20} color={themeColors.textInverse} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.imageHint, { color: themeColors.textSecondary }]}>
              Tap to change profile picture
            </Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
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
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            {/* Email */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Email <Text style={{ color: themeColors.error }}>*</Text>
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
                placeholder="Enter your email"
                placeholderTextColor={themeColors.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={false} // Email should not be editable directly here
              />
            </View>

            {/* Phone */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                Phone Number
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
                placeholder="Enter your phone number"
                placeholderTextColor={themeColors.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* About/Bio */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: themeColors.text }]}>
                About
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
                placeholder="Tell us about yourself..."
                placeholderTextColor={themeColors.textTertiary}
                value={about}
                onChangeText={setAbout}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: themeColors.textTertiary }]}>
                {about.length}/1000 characters
              </Text>
            </View>

            {/* Company-Specific Fields */}
            {userType === 'company' && (
              <>
                {/* Location */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.label, { color: themeColors.text }]}>
                    Location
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
                    placeholder="Enter company location"
                    placeholderTextColor={themeColors.textTertiary}
                    value={location}
                    onChangeText={setLocation}
                    autoCapitalize="words"
                  />
                </View>

                {/* Website */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.label, { color: themeColors.text }]}>
                    Website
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
                    placeholder="https://www.example.com"
                    placeholderTextColor={themeColors.textTertiary}
                    value={website}
                    onChangeText={setWebsite}
                    keyboardType="url"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                {/* Industry */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.label, { color: themeColors.text }]}>
                    Industry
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
                    placeholder="e.g., Technology, Healthcare, Finance"
                    placeholderTextColor={themeColors.textTertiary}
                    value={industry}
                    onChangeText={setIndustry}
                    autoCapitalize="words"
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
                    autoCapitalize="none"
                  />
                </View>

                {/* Founded */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.label, { color: themeColors.text }]}>
                    Founded Year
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
                    placeholder="e.g., 2020"
                    placeholderTextColor={themeColors.textTertiary}
                    value={founded}
                    onChangeText={setFounded}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                </View>
              </>
            )}

            {/* CV Upload Section - Only for Job Seekers */}
            {userType === 'jobSeeker' && (
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Resume/CV
                </Text>
                {cvUrl || cvName ? (
                <View
                  style={[
                    styles.cvContainer,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                    },
                  ]}
                >
                  <MaterialIcons name="description" size={24} color={themeColors.primary} />
                  <View style={styles.cvInfo}>
                    <Text style={[styles.cvName, { color: themeColors.text }]} numberOfLines={1}>
                      {cvName || 'CV.pdf'}
                    </Text>
                    <Text style={[styles.cvStatus, { color: themeColors.textSecondary }]}>
                      {cvUrl ? 'Uploaded' : 'Ready to upload'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleUploadCV}
                    disabled={uploadingCV}
                    style={styles.replaceCvButton}
                  >
                    {uploadingCV ? (
                      <ActivityIndicator size="small" color={themeColors.primary} />
                    ) : (
                      <MaterialIcons name="refresh" size={20} color={themeColors.primary} />
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.uploadCvButton,
                    {
                      backgroundColor: themeColors.backgroundSecondary,
                      borderColor: themeColors.border,
                    },
                    uploadingCV && styles.uploadCvButtonDisabled,
                  ]}
                  onPress={handleUploadCV}
                  disabled={uploadingCV}
                  activeOpacity={0.8}
                >
                  {uploadingCV ? (
                    <ActivityIndicator size="small" color={themeColors.primary} />
                  ) : (
                    <>
                      <MaterialIcons name="upload-file" size={24} color={themeColors.primary} />
                      <Text style={[styles.uploadCvText, { color: themeColors.primary }]}>
                        Upload CV/Resume
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
              <Text style={[styles.cvHint, { color: themeColors.textTertiary }]}>
                Upload your resume in PDF or DOC format
              </Text>
            </View>
            )}

          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.cancelButton,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelButtonText, { color: themeColors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                { backgroundColor: themeColors.primary },
                saving && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              activeOpacity={0.8}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={themeColors.textInverse} />
              ) : (
                <>
              <MaterialIcons name="check" size={20} color={themeColors.textInverse} />
              <Text style={[styles.saveButtonText, { color: themeColors.textInverse }]}>
                Save Changes
              </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  bannerSection: {
    position: 'relative',
    height: 200,
    marginBottom: 80,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bannerPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeBannerButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  changeBannerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginTop: -60, // Overlap with banner
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  imageHint: {
    fontSize: 12,
  },
  formSection: {
    paddingHorizontal: 20,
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
  charCount: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  cvContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  cvInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cvName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cvStatus: {
    fontSize: 12,
  },
  replaceCvButton: {
    padding: 8,
  },
  uploadCvButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 8,
    gap: 8,
  },
  uploadCvButtonDisabled: {
    opacity: 0.5,
  },
  uploadCvText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cvHint: {
    fontSize: 12,
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 8,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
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
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  bottomSpacer: {
    height: 20,
  },
});


