// CompanyReviewsScreen.js - View and manage company reviews
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Review Card Component
const ReviewCard = ({ review, colors }) => {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <MaterialIcons
        key={index}
        name={index < rating ? 'star' : 'star-border'}
        size={16}
        color={index < rating ? '#FFD700' : colors.textTertiary}
      />
    ));
  };

  return (
    <View
      style={[
        styles.reviewCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.reviewHeader}>
        <View style={styles.reviewerInfo}>
          <View
            style={[
              styles.avatarContainer,
              { backgroundColor: colors.primary + '20' },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {review.reviewerName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={[styles.reviewerName, { color: colors.text }]}>
              {review.reviewerName}
            </Text>
            <Text style={[styles.reviewDate, { color: colors.textTertiary }]}>
              {review.date}
            </Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          {renderStars(review.rating)}
        </View>
      </View>

      <Text style={[styles.reviewText, { color: colors.text }]}>
        {review.comment}
      </Text>

      {review.response && (
        <View
          style={[
            styles.responseContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <Text style={[styles.responseLabel, { color: colors.textSecondary }]}>
            Company Response:
          </Text>
          <Text style={[styles.responseText, { color: colors.text }]}>
            {review.response}
          </Text>
        </View>
      )}
    </View>
  );
};

export default function CompanyReviewsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const [filter, setFilter] = useState('all'); // 'all', '5', '4', '3', '2', '1'

  // Mock reviews data
  const reviews = [
    {
      id: '1',
      reviewerName: 'John Doe',
      rating: 5,
      comment: 'Great company to work with! Very professional and supportive team.',
      date: '2 weeks ago',
      response: 'Thank you for your feedback! We appreciate it.',
    },
    {
      id: '2',
      reviewerName: 'Jane Smith',
      rating: 4,
      comment: 'Good work environment and opportunities for growth.',
      date: '1 month ago',
    },
    {
      id: '3',
      reviewerName: 'Mike Johnson',
      rating: 5,
      comment: 'Excellent hiring process and communication throughout.',
      date: '2 months ago',
    },
  ];

  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  const filteredReviews =
    filter === 'all'
      ? reviews
      : reviews.filter((review) => review.rating === parseInt(filter));

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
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
          Company Reviews
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Rating Overview */}
        <View
          style={[
            styles.ratingOverview,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.ratingMain}>
            <Text style={[styles.ratingValue, { color: themeColors.text }]}>
              {averageRating.toFixed(1)}
            </Text>
            <View style={styles.starsContainer}>
              {Array.from({ length: 5 }).map((_, index) => (
                <MaterialIcons
                  key={index}
                  name={index < Math.round(averageRating) ? 'star' : 'star-border'}
                  size={24}
                  color={index < Math.round(averageRating) ? '#FFD700' : themeColors.textTertiary}
                />
              ))}
            </View>
            <Text style={[styles.ratingCount, { color: themeColors.textSecondary }]}>
              Based on {reviews.length} reviews
            </Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View
          style={[
            styles.filterContainer,
            { backgroundColor: themeColors.background },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'all' && {
                  backgroundColor: themeColors.primary,
                },
                filter !== 'all' && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setFilter('all')}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color:
                      filter === 'all' ? themeColors.textInverse : themeColors.text,
                  },
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {[5, 4, 3, 2, 1].map((rating) => (
              <TouchableOpacity
                key={rating}
                style={[
                  styles.filterButton,
                  filter === rating.toString() && {
                    backgroundColor: themeColors.primary,
                  },
                  filter !== rating.toString() && {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setFilter(rating.toString())}
              >
                <MaterialIcons
                  name="star"
                  size={16}
                  color={
                    filter === rating.toString()
                      ? themeColors.textInverse
                      : themeColors.text
                  }
                />
                <Text
                  style={[
                    styles.filterText,
                    {
                      color:
                        filter === rating.toString()
                          ? themeColors.textInverse
                          : themeColors.text,
                    },
                  ]}
                >
                  {rating}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Reviews List */}
        <View style={styles.reviewsContainer}>
          {filteredReviews.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons
                name="star-border"
                size={64}
                color={themeColors.textTertiary}
              />
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No reviews found
              </Text>
            </View>
          ) : (
            filteredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} colors={themeColors} />
            ))
          )}
        </View>
      </ScrollView>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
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
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  ratingOverview: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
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
  ratingMain: {
    alignItems: 'center',
  },
  ratingValue: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },
  ratingCount: {
    fontSize: 14,
  },
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 12,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    gap: 4,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  reviewsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  reviewCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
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
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  responseContainer: {
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  responseLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  responseText: {
    fontSize: 14,
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
});
