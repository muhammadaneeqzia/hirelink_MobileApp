// CompanyAnalyticsScreen.js - Company analytics and insights screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getCompanyAnalytics,
  getApplicationsChartData,
  getViewsChartData,
  getJobPerformanceData,
} from '../lib/users/analytics';
import BarChart from '../components/BarChart';
import LineChart from '../components/LineChart';

const { width } = Dimensions.get('window');

// Metric Card Component
const MetricCard = ({ icon, label, value, change, trend, colors }) => {
  const isPositive = trend === 'up';
  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.metricHeader}>
        <View
          style={[
            styles.metricIconContainer,
            { backgroundColor: colors.primary + '20' },
          ]}
        >
          <MaterialIcons name={icon} size={24} color={colors.primary} />
        </View>
        {change && (
          <View
            style={[
              styles.trendBadge,
              {
                backgroundColor: isPositive ? '#4CAF50' + '20' : colors.error + '20',
              },
            ]}
          >
            <MaterialIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={14}
              color={isPositive ? '#4CAF50' : colors.error}
            />
            <Text
              style={[
                styles.trendText,
                {
                  color: isPositive ? '#4CAF50' : colors.error,
                },
              ]}
            >
              {change}
            </Text>
          </View>
        )}
      </View>
      <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
};

export default function CompanyAnalyticsScreen({ navigation }) {
  const { themeColors } = useTheme();
  const { showError } = useToast();
  const [timeRange, setTimeRange] = useState('30d'); // '7d', '30d', '90d', '1y'
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    totalViews: 0,
    totalApplications: 0,
    activeJobs: 0,
    responseRate: 0,
    avgTimeToHire: 'N/A',
    topPerformingJob: 'N/A',
    applicationsTrend: 0,
    viewsTrend: 0,
  });
  const [applicationsData, setApplicationsData] = useState([]);
  const [viewsData, setViewsData] = useState([]);
  const [jobPerformanceData, setJobPerformanceData] = useState([]);

  const timeRanges = [
    { key: '7d', label: '7 Days' },
    { key: '30d', label: '30 Days' },
    { key: '90d', label: '90 Days' },
    { key: '1y', label: '1 Year' },
  ];

  // Load analytics data
  useEffect(() => {
    loadAnalytics();
  }, []);

  // Reload when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAnalytics();
    });
    return unsubscribe;
  }, [navigation]);

  // Reload when time range changes
  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        showError('User not found. Please login again.');
        return;
      }

      // Load all analytics data in parallel
      const [analyticsResult, applicationsChartResult, viewsChartResult, jobPerformanceResult] = await Promise.all([
        getCompanyAnalytics(userId, timeRange),
        getApplicationsChartData(userId, timeRange === '7d' ? '7d' : '30d'),
        getViewsChartData(userId, timeRange),
        getJobPerformanceData(userId),
      ]);

      if (analyticsResult.success && analyticsResult.analytics) {
        setAnalyticsData(analyticsResult.analytics);
      } else {
        showError(analyticsResult.error || 'Failed to load analytics');
      }

      if (applicationsChartResult.success && applicationsChartResult.data) {
        setApplicationsData(applicationsChartResult.data);
      }

      if (viewsChartResult.success && viewsChartResult.data) {
        setViewsData(viewsChartResult.data);
      }

      if (jobPerformanceResult.success && jobPerformanceResult.data) {
        setJobPerformanceData(jobPerformanceResult.data);
      }
    } catch (error) {
      console.error('Load analytics error:', error);
      showError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const maxApplications = applicationsData.length > 0
    ? Math.max(...applicationsData.map((d) => d.value), 1)
    : 1;
  const maxViews = viewsData.length > 0
    ? Math.max(...viewsData.map((d) => d.value), 1)
    : 1;
  const maxJobViews = jobPerformanceData.length > 0
    ? Math.max(...jobPerformanceData.map((d) => d.value), 1)
    : 1;

  // Format numbers
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Analytics
        </Text>
      </View>

      {/* Time Range Selector */}
      <View
        style={[
          styles.timeRangeContainer,
          { backgroundColor: themeColors.background },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.timeRangeScroll}
        >
          {timeRanges.map((range) => (
            <TouchableOpacity
              key={range.key}
              style={[
                styles.timeRangeButton,
                timeRange === range.key && {
                  backgroundColor: themeColors.primary,
                },
                timeRange !== range.key && {
                  backgroundColor: themeColors.backgroundSecondary,
                  borderColor: themeColors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setTimeRange(range.key)}
            >
              <Text
                style={[
                  styles.timeRangeText,
                  {
                    color:
                      timeRange === range.key
                        ? themeColors.textInverse
                        : themeColors.text,
                  },
                ]}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading analytics...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Overview Metrics */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Overview
            </Text>
            <View style={styles.metricsGrid}>
              <MetricCard
                icon="visibility"
                label="Total Views"
                value={formatNumber(analyticsData.totalViews)}
                change={analyticsData.viewsTrend !== 0 ? `${analyticsData.viewsTrend > 0 ? '+' : ''}${analyticsData.viewsTrend}%` : null}
                trend={analyticsData.viewsTrend >= 0 ? 'up' : 'down'}
                colors={themeColors}
              />
              <MetricCard
                icon="people"
                label="Applications"
                value={analyticsData.totalApplications.toString()}
                change={analyticsData.applicationsTrend !== 0 ? `${analyticsData.applicationsTrend > 0 ? '+' : ''}${analyticsData.applicationsTrend}%` : null}
                trend={analyticsData.applicationsTrend >= 0 ? 'up' : 'down'}
                colors={themeColors}
              />
              <MetricCard
                icon="work"
                label="Active Jobs"
                value={analyticsData.activeJobs.toString()}
                colors={themeColors}
              />
              <MetricCard
                icon="check-circle"
                label="Response Rate"
                value={`${analyticsData.responseRate}%`}
                colors={themeColors}
              />
            </View>
          </View>

          {/* Applications Chart */}
          {applicationsData.length > 0 && (
            <View style={styles.section}>
              <View style={styles.chartHeader}>
                <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                  Applications {timeRange === '7d' ? 'This Week' : `Last ${timeRange}`}
                </Text>
                {analyticsData.applicationsTrend !== 0 && (
                  <View
                    style={[
                      styles.chartBadge,
                      { backgroundColor: themeColors.primary + '20' },
                    ]}
                  >
                    <MaterialIcons
                      name={analyticsData.applicationsTrend >= 0 ? 'trending-up' : 'trending-down'}
                      size={14}
                      color={themeColors.primary}
                    />
                    <Text style={[styles.chartBadgeText, { color: themeColors.primary }]}>
                      {analyticsData.applicationsTrend > 0 ? '+' : ''}{analyticsData.applicationsTrend}% from last period
                    </Text>
                  </View>
                )}
              </View>
              <View
                style={[
                  styles.chartCard,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                  },
                ]}
              >
                <BarChart
                  data={applicationsData}
                  maxValue={maxApplications}
                  colors={themeColors}
                />
              </View>
            </View>
          )}

          {/* Views Trend Chart */}
          {viewsData.length > 0 && (
            <View style={styles.section}>
              <View style={styles.chartHeader}>
                <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                  Job Views Trend
                </Text>
                {analyticsData.viewsTrend !== 0 && (
                  <View
                    style={[
                      styles.chartBadge,
                      { backgroundColor: '#4CAF50' + '20' },
                    ]}
                  >
                    <MaterialIcons
                      name={analyticsData.viewsTrend >= 0 ? 'trending-up' : 'trending-down'}
                      size={14}
                      color="#4CAF50"
                    />
                    <Text style={[styles.chartBadgeText, { color: '#4CAF50' }]}>
                      {analyticsData.viewsTrend >= 0 ? 'Growing' : 'Declining'}
                    </Text>
                  </View>
                )}
              </View>
              <View
                style={[
                  styles.chartCard,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                  },
                ]}
              >
                <LineChart
                  data={viewsData}
                  maxValue={maxViews}
                  colors={themeColors}
                />
              </View>
            </View>
          )}

          {/* Job Performance Chart */}
          {jobPerformanceData.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                Job Performance by Views
              </Text>
              <View
                style={[
                  styles.chartCard,
                  {
                    backgroundColor: themeColors.backgroundSecondary,
                    borderColor: themeColors.border,
                  },
                ]}
              >
                <BarChart
                  data={jobPerformanceData}
                  maxValue={maxJobViews}
                  colors={themeColors}
                />
              </View>
            </View>
          )}

        {/* Performance Metrics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Performance Metrics
          </Text>
          <View
            style={[
              styles.performanceCard,
              {
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={styles.performanceItem}>
              <View style={styles.performanceLeft}>
                <MaterialIcons
                  name="schedule"
                  size={24}
                  color={themeColors.primary}
                />
                <View style={styles.performanceInfo}>
                  <Text style={[styles.performanceLabel, { color: themeColors.textSecondary }]}>
                    Average Time to Hire
                  </Text>
                  <Text style={[styles.performanceValue, { color: themeColors.text }]}>
                    {analyticsData.avgTimeToHire}
                  </Text>
                </View>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
            <View style={styles.performanceItem}>
              <View style={styles.performanceLeft}>
                <MaterialIcons name="star" size={24} color={themeColors.accent} />
                <View style={styles.performanceInfo}>
                  <Text style={[styles.performanceLabel, { color: themeColors.textSecondary }]}>
                    Top Performing Job
                  </Text>
                  <Text style={[styles.performanceValue, { color: themeColors.text }]}>
                    {analyticsData.topPerformingJob}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>


          {/* Insights */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Insights & Recommendations
            </Text>
            <View
              style={[
                styles.insightCard,
                {
                  backgroundColor: themeColors.primary + '10',
                  borderColor: themeColors.primary + '30',
                },
              ]}
            >
              <MaterialIcons name="lightbulb" size={24} color={themeColors.primary} />
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: themeColors.text }]}>
                  {analyticsData.responseRate < 50
                    ? 'Improve Response Rate'
                    : analyticsData.totalApplications === 0
                    ? 'Get More Applications'
                    : 'Improve Your Job Postings'}
                </Text>
                <Text style={[styles.insightText, { color: themeColors.textSecondary }]}>
                  {analyticsData.responseRate < 50
                    ? 'Responding to applications quickly can improve candidate experience and increase acceptance rates.'
                    : analyticsData.totalApplications === 0
                    ? 'Adding salary information and detailed job descriptions can increase applications by up to 30%.'
                    : 'Keep your job postings updated and respond to applications promptly to maintain high engagement.'}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  timeRangeContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 12,
  },
  timeRangeScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  timeRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  timeRangeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: (width - 52) / 2,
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
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
  },
  performanceCard: {
    borderRadius: 12,
    padding: 16,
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
  performanceItem: {
    paddingVertical: 12,
  },
  performanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  performanceInfo: {
    flex: 1,
  },
  performanceLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  performanceValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  chartBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartCard: {
    borderRadius: 12,
    padding: 16,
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
  insightCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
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
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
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
