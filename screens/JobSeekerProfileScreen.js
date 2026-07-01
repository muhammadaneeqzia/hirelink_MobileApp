// JobSeekerProfileScreen.js - LinkedIn-style profile screen for job seekers
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getCurrentUser, getUserProfile, signOutUser } from '../lib/users/users';
import { navigateToLoginAfterLogout } from '../lib/navigation/authNavigation';
import { getUserSkills, addUserSkill, removeUserSkill } from '../lib/users/skills';
import { getPosts, createPost, deletePost } from '../lib/users/posts';
import { calculateJobSeekerProgress, getProgressColor, getProgressMessage } from '../lib/utils/profileProgress';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Animated } from 'react-native';

// Skill Tag Component
const SkillTag = ({ skill, onRemove, colors, editable = false }) => {
  return (
    <View
      style={[
        styles.skillTag,
        { backgroundColor: colors.primary + '20' },
      ]}
    >
      <Text style={[styles.skillText, { color: colors.primary }]}>{skill}</Text>
      {editable && (
        <TouchableOpacity onPress={onRemove} style={styles.removeSkillButton}>
          <MaterialIcons name="close" size={16} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString();
};

// Post Card Component
const PostCard = ({ post, onPress, onDelete, colors, isOwnPost = false }) => {
  const authorName = post.users?.full_name || 'User';
  const authorInitial = authorName.charAt(0).toUpperCase();
  const profileImage = post.users?.profileImg_Url;

  return (
    <TouchableOpacity
      style={[
        styles.postCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.postHeader}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.postAvatarImage} />
        ) : (
          <View
            style={[
              styles.postAvatar,
              { backgroundColor: colors.primary + '20' },
            ]}
          >
            <Text style={[styles.postAvatarText, { color: colors.primary }]}>
              {authorInitial}
            </Text>
          </View>
        )}
        <View style={styles.postAuthorInfo}>
          <Text style={[styles.postAuthorName, { color: colors.text }]}>
            {authorName}
          </Text>
          <Text style={[styles.postTime, { color: colors.textTertiary }]}>
            {formatTime(post.created_at)}
          </Text>
        </View>
        {isOwnPost && onDelete && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onDelete(post.id);
            }}
            style={styles.deletePostButton}
          >
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>
      {post.title && (
        <Text style={[styles.postTitle, { color: colors.text }]}>
          {post.title}
        </Text>
      )}
      {post.content && (
        <Text style={[styles.postContent, { color: colors.text }]} numberOfLines={4}>
          {post.content}
        </Text>
      )}
      {post.image_url && (
        <Image source={{ uri: post.image_url }} style={styles.postImage} />
      )}
      {post.video_url && (
        <View style={styles.videoContainer}>
          <MaterialIcons name="play-circle-filled" size={48} color={colors.primary} />
          <Text style={[styles.videoText, { color: colors.text }]}>Video</Text>
        </View>
      )}
      <View style={styles.postFooter}>
        <TouchableOpacity style={styles.postAction}>
          <MaterialIcons name="thumb-up" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            {post.likes || 0}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <MaterialIcons name="comment" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            {post.comments_count || 0}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <MaterialIcons name="share" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function JobSeekerProfileScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [showAddPostModal, setShowAddPostModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState(null);
  const [newPostVideo, setNewPostVideo] = useState(null);

  // User data from database
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    about: '',
    profileImage: null,
    coverImage: null,
    phone: '',
    cvUrl: null,
  });
  const [profileProgress, setProfileProgress] = useState({ percentage: 0, missingFields: [] });
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  // Load user data on mount
  useEffect(() => {
    loadUserData();
  }, []);

  // Reload data when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const result = await getUserProfile(userId);
      if (result.success && result.user) {
        const userDataObj = {
          name: result.user.full_name || '',
          email: result.user.email || '',
          about: result.user.about || '',
          profileImage: result.user.profileImg_Url,
          coverImage: result.user.bannerImg_Url,
          phone: result.user.phone || '',
          cvUrl: result.user.cv_Url || null,
        };
        setUserData(userDataObj);

        // Load user skills
        const skillsResult = await getUserSkills(userId);
        if (skillsResult.success && skillsResult.skills) {
          const skillsList = skillsResult.skills.map(skill => skill.skill_name);
          setSkills(skillsList);
          
          // Calculate profile progress
          const progress = calculateJobSeekerProgress({
            full_name: userDataObj.name,
            email: userDataObj.email,
            profileImg_Url: userDataObj.profileImage,
            bannerImg_Url: userDataObj.coverImage,
            about: userDataObj.about,
            phone: userDataObj.phone,
            cv_Url: userDataObj.cvUrl,
          }, skillsList);
          setProfileProgress(progress);
          
          // Animate progress bar
          Animated.timing(progressAnim, {
            toValue: progress.percentage,
            duration: 800,
            useNativeDriver: false,
          }).start();
        } else {
          // Calculate progress without skills
          const progress = calculateJobSeekerProgress({
            full_name: userDataObj.name,
            email: userDataObj.email,
            profileImg_Url: userDataObj.profileImage,
            bannerImg_Url: userDataObj.coverImage,
            about: userDataObj.about,
            phone: userDataObj.phone,
            cv_Url: userDataObj.cvUrl,
          }, []);
          setProfileProgress(progress);
          
          Animated.timing(progressAnim, {
            toValue: progress.percentage,
            duration: 800,
            useNativeDriver: false,
          }).start();
        }

        // Load user posts
        const postsResult = await getPosts(userId, null, 20);
        if (postsResult.success && postsResult.posts) {
          setPosts(postsResult.posts);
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

  const [skills, setSkills] = useState([]);

  const [posts, setPosts] = useState([]);

  const handleAddSkill = async () => {
    if (!newSkill.trim()) {
      return;
    }

    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      showError('User not found');
      return;
    }

    const result = await addUserSkill(userId, newSkill.trim());
    if (result.success) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
      setShowAddSkillModal(false);
    } else {
      showError(result.error);
    }
  };

  const handleRemoveSkill = async (skillToRemove) => {
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      showError('User not found');
      return;
    }

    // Get skill ID from database
    const skillsResult = await getUserSkills(userId);
    if (skillsResult.success) {
      const skillToDelete = skillsResult.skills.find(s => s.skill_name === skillToRemove);
      if (skillToDelete) {
        const result = await removeUserSkill(skillToDelete.id);
        if (result.success) {
          setSkills(skills.filter((skill) => skill !== skillToRemove));
        } else {
          showError(result.error);
        }
      }
    }
  };

  const handleDeletePost = async (postId) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deletePost(postId);
            if (result.success) {
              // Reload posts
              const userId = await AsyncStorage.getItem('userId');
              if (userId) {
                const postsResult = await getPosts(userId, null, 20);
                if (postsResult.success && postsResult.posts) {
                  setPosts(postsResult.posts);
                }
              }
              showSuccess('Post deleted successfully');
            } else {
              showError(result.error);
            }
          },
        },
      ]
    );
  };

  const handleAddPost = async () => {
    if (!newPostContent.trim() && !newPostImage && !newPostVideo) {
      showError('Please add some content to your post');
      return;
    }

    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      showError('User not found');
      return;
    }

    try {
      // TODO: Upload image/video to storage first if needed
      // For now, storing local URI (you'll need to upload to Supabase Storage)
      
      const postData = {
        post_type: 'post',
        title: newPostContent.trim().substring(0, 100), // Use first 100 chars as title
        content: newPostContent.trim(),
        image_url: newPostImage || null,
        video_url: newPostVideo || null,
      };

      const result = await createPost(userId, postData);
      if (result.success) {
        // Reload posts
        const postsResult = await getPosts(userId, null, 20);
        if (postsResult.success && postsResult.posts) {
          setPosts(postsResult.posts);
        }
        setNewPostContent('');
        setNewPostImage(null);
        setNewPostVideo(null);
        setShowAddPostModal(false);
        showSuccess('Post created successfully!');
      } else {
        showError(result.error);
      }
    } catch (error) {
      console.error('Add post error:', error);
      showError('Failed to create post. Please try again.');
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setNewPostImage(result.assets[0].uri);
      setNewPostVideo(null);
    }
  };

  const handlePickVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setNewPostVideo(result.assets[0].uri);
      setNewPostImage(null);
    }
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile', { userData });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            const result = await signOutUser();
            if (result.success) {
              showSuccess('Logged out successfully');
              navigateToLoginAfterLogout(navigation);
            } else {
              showError(result.error || 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: themeColors.background }]}
        edges={['top']}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          {userData.coverImage ? (
            <Image source={{ uri: userData.coverImage }} style={styles.coverImage} />
          ) : (
            <View
              style={[
                styles.coverPlaceholder,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <MaterialIcons name="image" size={48} color={themeColors.primary} />
            </View>
          )}
          <TouchableOpacity
            style={[styles.editCoverButton, { backgroundColor: themeColors.background }]}
            onPress={async () => {
              const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Permission needed', 'Please grant camera roll permissions');
                return;
              }
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
              });
              if (!result.canceled) {
                setUserData({ ...userData, coverImage: result.assets[0].uri });
              }
            }}
          >
            <MaterialIcons name="camera-alt" size={20} color={themeColors.text} />
          </TouchableOpacity>
        </View>

        {/* Profile Progress Card */}
        {profileProgress.percentage < 100 && (
          <View
            style={[
              styles.progressCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.progressHeader}>
              <View style={styles.progressHeaderLeft}>
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={getProgressColor(profileProgress.percentage)}
                />
                <Text style={[styles.progressTitle, { color: themeColors.text }]}>
                  Profile Completion
                </Text>
              </View>
              <Text
                style={[
                  styles.progressPercentage,
                  { color: getProgressColor(profileProgress.percentage) },
                ]}
              >
                {profileProgress.percentage}%
              </Text>
            </View>
            <Text style={[styles.progressMessage, { color: themeColors.textSecondary }]}>
              {getProgressMessage(profileProgress.percentage)}
            </Text>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBarBackground,
                  { backgroundColor: themeColors.border + '40' },
                ]}
              >
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0%', '100%'],
                      }),
                      backgroundColor: getProgressColor(profileProgress.percentage),
                    },
                  ]}
                />
              </View>
            </View>
            {profileProgress.missingFields.length > 0 && (
              <TouchableOpacity
                onPress={handleEditProfile}
                style={styles.completeProfileButton}
              >
                <Text style={[styles.completeProfileText, { color: themeColors.primary }]}>
                  Complete Profile →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            {userData.profileImage ? (
              <Image source={{ uri: userData.profileImage }} style={styles.profileImage} />
            ) : (
              <View
                style={[
                  styles.profileImagePlaceholder,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <Text style={[styles.profileImageText, { color: themeColors.textInverse }]}>
                  {userData.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.editImageButton, { backgroundColor: themeColors.primary }]}
              onPress={async () => {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (status !== 'granted') {
                  Alert.alert('Permission needed', 'Please grant camera roll permissions');
                  return;
                }
                const result = await ImagePicker.launchImageLibraryAsync({
                  mediaTypes: ImagePicker.MediaTypeOptions.Images,
                  allowsEditing: true,
                  aspect: [1, 1],
                  quality: 0.8,
                });
                if (!result.canceled) {
                  setUserData({ ...userData, profileImage: result.assets[0].uri });
                }
              }}
            >
              <MaterialIcons name="camera-alt" size={16} color={themeColors.textInverse} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.profileName, { color: themeColors.text }]}>
            {userData.name || 'User'}
          </Text>
          <Text style={[styles.profileEmail, { color: themeColors.textSecondary }]}>
            {userData.email}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: themeColors.primary }]}
              onPress={handleEditProfile}
            >
              <MaterialIcons name="edit" size={18} color={themeColors.textInverse} />
              <Text style={[styles.primaryButtonText, { color: themeColors.textInverse }]}>
                Edit Profile
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { borderColor: themeColors.primary },
              ]}
            >
              <MaterialIcons name="share" size={18} color={themeColors.primary} />
              <Text style={[styles.secondaryButtonText, { color: themeColors.primary }]}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bio Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>About</Text>
            <TouchableOpacity onPress={handleEditProfile}>
              <MaterialIcons name="edit" size={20} color={themeColors.primary} />
            </TouchableOpacity>
          </View>
          <View
            style={[
              styles.bioCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text style={[styles.bioText, { color: themeColors.text }]}>
              {userData.about || 'No bio available. Add one to tell others about yourself!'}
            </Text>
          </View>
        </View>

        {/* Skills Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Skills</Text>
            <TouchableOpacity onPress={() => setShowAddSkillModal(true)}>
              <MaterialIcons name="add" size={24} color={themeColors.primary} />
            </TouchableOpacity>
          </View>
          <View
            style={[
              styles.skillsCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            {skills.length === 0 ? (
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No skills added yet. Tap + to add skills.
              </Text>
            ) : (
              <View style={styles.skillsContainer}>
                {skills.map((skill, index) => (
                  <SkillTag
                    key={index}
                    skill={skill}
                    onRemove={() => handleRemoveSkill(skill)}
                    colors={themeColors}
                    editable={true}
                  />
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Posts Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Posts</Text>
            <TouchableOpacity onPress={() => setShowAddPostModal(true)}>
              <MaterialIcons name="add" size={24} color={themeColors.primary} />
            </TouchableOpacity>
          </View>

          {posts.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                },
              ]}
            >
              <MaterialIcons
                name="post-add"
                size={48}
                color={themeColors.textTertiary}
              />
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No posts yet
              </Text>
              <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
                Share your thoughts and updates
              </Text>
            </View>
          ) : (
            <View style={styles.postsContainer}>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  colors={themeColors}
                  isOwnPost={true}
                  onDelete={handleDeletePost}
                />
              ))}
            </View>
          )}
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Contact Information
          </Text>
          <View
            style={[
              styles.contactCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.contactItem}>
              <MaterialIcons name="email" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.contactText, { color: themeColors.text }]}>
                {userData.email}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
            <View style={styles.contactItem}>
              <MaterialIcons name="phone" size={20} color={themeColors.textSecondary} />
              <Text style={[styles.contactText, { color: themeColors.text }]}>
                {userData.phone}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: themeColors.error + '20' }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <MaterialIcons name="logout" size={20} color={themeColors.error} />
          <Text style={[styles.logoutButtonText, { color: themeColors.error }]}>
            Logout
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Add Skill Modal */}
      <Modal
        visible={showAddSkillModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddSkillModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: themeColors.background },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>
                Add Skill
              </Text>
              <TouchableOpacity onPress={() => setShowAddSkillModal(false)}>
                <MaterialIcons name="close" size={24} color={themeColors.text} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  color: themeColors.text,
                },
              ]}
              placeholder="Enter skill name"
              placeholderTextColor={themeColors.textTertiary}
              value={newSkill}
              onChangeText={setNewSkill}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: themeColors.primary }]}
              onPress={handleAddSkill}
            >
              <Text style={[styles.modalButtonText, { color: themeColors.textInverse }]}>
                Add Skill
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Post Modal */}
      <Modal
        visible={showAddPostModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddPostModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: themeColors.background },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>
                Create Post
              </Text>
              <TouchableOpacity onPress={() => setShowAddPostModal(false)}>
                <MaterialIcons name="close" size={24} color={themeColors.text} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[
                styles.modalTextArea,
                {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  color: themeColors.text,
                },
              ]}
              placeholder="What's on your mind?"
              placeholderTextColor={themeColors.textTertiary}
              value={newPostContent}
              onChangeText={setNewPostContent}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            
            {/* Media Preview */}
            {(newPostImage || newPostVideo) && (
              <View style={styles.mediaPreview}>
                {newPostImage && (
                  <View style={styles.mediaPreviewItem}>
                    <Image source={{ uri: newPostImage }} style={styles.mediaPreviewImage} />
                    <TouchableOpacity
                      style={styles.removeMediaButton}
                      onPress={() => setNewPostImage(null)}
                    >
                      <MaterialIcons name="close" size={20} color={themeColors.textInverse} />
                    </TouchableOpacity>
                  </View>
                )}
                {newPostVideo && (
                  <View style={styles.mediaPreviewItem}>
                    <View style={[styles.videoPreview, { backgroundColor: themeColors.primary + '20' }]}>
                      <MaterialIcons name="videocam" size={32} color={themeColors.primary} />
                    </View>
                    <TouchableOpacity
                      style={styles.removeMediaButton}
                      onPress={() => setNewPostVideo(null)}
                    >
                      <MaterialIcons name="close" size={20} color={themeColors.textInverse} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* Media Buttons */}
            <View style={styles.mediaButtons}>
              <TouchableOpacity
                style={[styles.mediaButton, { backgroundColor: themeColors.backgroundSecondary }]}
                onPress={handlePickImage}
              >
                <MaterialIcons name="image" size={20} color={themeColors.primary} />
                <Text style={[styles.mediaButtonText, { color: themeColors.text }]}>Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mediaButton, { backgroundColor: themeColors.backgroundSecondary }]}
                onPress={handlePickVideo}
              >
                <MaterialIcons name="videocam" size={20} color={themeColors.primary} />
                <Text style={[styles.mediaButtonText, { color: themeColors.text }]}>Video</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[
                styles.modalButton,
                {
                  backgroundColor: themeColors.primary,
                  opacity: newPostContent.trim() ? 1 : 0.5,
                },
              ]}
              onPress={handleAddPost}
              disabled={!newPostContent.trim()}
            >
              <Text style={[styles.modalButtonText, { color: themeColors.textInverse }]}>
                Post
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  coverContainer: {
    height: 200,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editCoverButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  progressCard: {
    margin: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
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
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressMessage: {
    fontSize: 13,
    marginBottom: 12,
  },
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  completeProfileButton: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  completeProfileText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    marginTop: -60,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  profileImageText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  bioCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 20,
  },
  skillsCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '500',
  },
  removeSkillButton: {
    marginLeft: 4,
  },
  postsContainer: {
    gap: 12,
  },
  postCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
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
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  postAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  postAvatarText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  postAuthorInfo: {
    flex: 1,
  },
  deletePostButton: {
    marginLeft: 'auto',
    padding: 8,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  postAuthorName: {
    fontSize: 16,
    fontWeight: '600',
  },
  postTime: {
    fontSize: 12,
    marginTop: 2,
  },
  postContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    gap: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postActionText: {
    fontSize: 14,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  contactCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  contactText: {
    fontSize: 14,
    flex: 1,
  },
  divider: {
    height: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalInput: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 16,
    fontSize: 16,
  },
  modalTextArea: {
    minHeight: 120,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    borderWidth: 1,
    marginBottom: 16,
    fontSize: 16,
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  mediaPreview: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  mediaPreviewItem: {
    position: 'relative',
  },
  mediaPreviewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  videoPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeMediaButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  mediaButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  mediaButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  videoContainer: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  videoText: {
    marginTop: 8,
    fontSize: 14,
  },
  settingsCard: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsInfo: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingsSubtitle: {
    fontSize: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 24,
  },
});
