// MyPostsScreen.js - Screen to view and manage user's posts
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getPosts, deletePost, updatePost } from '../lib/users/posts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';

const { width } = Dimensions.get('window');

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
const PostCard = ({ post, onPress, onDelete, colors }) => {
  const postType = post.post_type || 'post';
  const isJob = postType === 'job';
  
  return (
    <View
      style={[
        styles.postCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.postHeader}>
        <View style={styles.postTypeContainer}>
          <View
            style={[
              styles.postTypeBadge,
              {
                backgroundColor:
                  isJob ? colors.primary + '20' : colors.accent + '20',
              },
            ]}
          >
            <MaterialIcons
              name={isJob ? 'work' : 'post-add'}
              size={16}
              color={isJob ? colors.primary : colors.accent}
            />
            <Text
              style={[
                styles.postTypeText,
                {
                  color: isJob ? colors.primary : colors.accent,
                },
              ]}
            >
              {isJob ? 'Job Post' : postType === 'update' ? 'Update' : 'Post'}
            </Text>
          </View>
          <Text style={[styles.postDate, { color: colors.textTertiary }]}>
            {formatTime(post.created_at)}
          </Text>
        </View>
      </View>

      <Text style={[styles.postTitle, { color: colors.text }]} numberOfLines={2}>
        {post.title || post.job_title || 'Untitled'}
      </Text>

      {/* Post Content Preview */}
      {post.content && !isJob && (
        <Text style={[styles.postContent, { color: colors.textSecondary }]} numberOfLines={3}>
          {post.content}
        </Text>
      )}

      {/* Job Description Preview */}
      {isJob && post.job_description && (
        <Text style={[styles.postContent, { color: colors.textSecondary }]} numberOfLines={2}>
          {post.job_description}
        </Text>
      )}

      {/* Post Image Preview */}
      {post.image_url && (
        <Image
          source={{ uri: post.image_url }}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      {isJob && (
        <View style={styles.jobInfo}>
          {post.job_location && (
            <View style={styles.jobInfoItem}>
              <MaterialIcons name="location-on" size={16} color={colors.textSecondary} />
              <Text style={[styles.jobInfoText, { color: colors.textSecondary }]}>
                {post.job_location}
              </Text>
            </View>
          )}
          {post.job_salary && (
            <View style={styles.jobInfoItem}>
              <MaterialIcons name="attach-money" size={16} color={colors.textSecondary} />
              <Text style={[styles.jobInfoText, { color: colors.textSecondary }]}>
                {post.job_salary}
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.postStats}>
        <View style={styles.statItem}>
          <MaterialIcons name="visibility" size={16} color={colors.textTertiary} />
          <Text style={[styles.statText, { color: colors.textTertiary }]}>
            {post.views || 0} views
          </Text>
        </View>
        {isJob && (
          <View style={styles.statItem}>
            <MaterialIcons name="people" size={16} color={colors.textTertiary} />
            <Text style={[styles.statText, { color: colors.textTertiary }]}>
              {post.comments_count || 0} applications
            </Text>
          </View>
        )}
        <View style={styles.statItem}>
          <MaterialIcons name="thumb-up" size={16} color={colors.textTertiary} />
          <Text style={[styles.statText, { color: colors.textTertiary }]}>
            {post.likes || 0} likes
          </Text>
        </View>
      </View>
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.postActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary + '20' }]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <MaterialIcons name="edit" size={18} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.primary }]}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.error + '20' }]}
          onPress={onDelete}
          activeOpacity={0.7}
        >
          <MaterialIcons name="delete" size={18} color={colors.error} />
          <Text style={[styles.actionButtonText, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function MyPostsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError, showSuccess } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [posts, setPosts] = useState([]);

  // Load posts on mount
  useEffect(() => {
    loadPosts();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadPosts();
    });
    return unsubscribe;
  }, [navigation]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      const result = await getPosts(userId, null, 50);
      if (result.success && result.posts) {
        // Sort posts by created_at (newest first)
        const sortedPosts = result.posts.sort((a, b) => {
          return new Date(b.created_at) - new Date(a.created_at);
        });
        setPosts(sortedPosts);
      } else {
        showError(result.error || 'Failed to load posts');
      }
    } catch (error) {
      console.error('Load posts error:', error);
      showError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handlePostPress = (post) => {
    // Navigate to Post screen with post data for editing
    navigation.navigate('Post', { post: post, mode: 'edit' });
  };

  const handleDeletePost = (post) => {
    setSelectedPost(post);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedPost) {
      const result = await deletePost(selectedPost.id);
      if (result.success) {
        setPosts(posts.filter((p) => p.id !== selectedPost.id));
        setDeleteModalVisible(false);
        setSelectedPost(null);
        showSuccess('Post deleted successfully');
      } else {
        showError(result.error);
      }
    }
  };

  const handleCreatePost = () => {
    navigation.navigate('Post');
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>My Posts</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreatePost}
        >
          <MaterialIcons name="add" size={24} color={themeColors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading posts...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="post-add"
              size={64}
              color={themeColors.textTertiary}
            />
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No posts yet
            </Text>
            <Text style={[styles.emptySubtext, { color: themeColors.textTertiary }]}>
              Create your first post to get started
            </Text>
            <TouchableOpacity
              style={[styles.createPostButton, { backgroundColor: themeColors.primary }]}
              onPress={handleCreatePost}
            >
              <Text style={[styles.createPostButtonText, { color: themeColors.textInverse }]}>
                Create Post
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.statsContainer}>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: themeColors.backgroundSecondary },
                ]}
              >
                <Text style={[styles.statValue, { color: themeColors.text }]}>
                  {posts.length}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Total Posts
                </Text>
              </View>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: themeColors.backgroundSecondary },
                ]}
              >
                <Text style={[styles.statValue, { color: themeColors.text }]}>
                  {posts.filter(p => p.post_type === 'job').reduce((sum, post) => sum + (post.comments_count || 0), 0)}
                </Text>
                <Text style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Total Applications
                </Text>
              </View>
            </View>

            <View style={styles.postsContainer}>
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                All Posts
              </Text>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onPress={() => handlePostPress(post)}
                  onDelete={() => handleDeletePost(post)}
                  colors={themeColors}
                />
              ))}
            </View>
          </>
        )}
        </ScrollView>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setSelectedPost(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        itemName={selectedPost?.title}
        confirmText="Delete Post"
        cancelText="Cancel"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
  },
  createButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  createPostButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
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
  createPostButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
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
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  postsContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  postCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    position: 'relative',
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
    marginBottom: 12,
  },
  postTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  postTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  postDate: {
    fontSize: 12,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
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
  jobInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  jobInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobInfoText: {
    fontSize: 14,
  },
  postStats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  postActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
});
