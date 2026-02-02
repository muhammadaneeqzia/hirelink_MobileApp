// CompanyAnalyticsScreen.js - Company analytics and insights screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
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
  const [timeRange, setTimeRange] = useState('30d'); // '7d', '30d', '90d', '1y'

  const timeRanges = [
    { key: '7d', label: '7 Days' },
    { key: '30d', label: '30 Days' },
    { key: '90d', label: '90 Days' },
    { key: '1y', label: '1 Year' },
  ];

  // Mock analytics data
  const analyticsData = {
    totalViews: '1,245',
    totalApplications: '89',
    activeJobs: '12',
    responseRate: '78%',
    avgTimeToHire: '14 days',
    topPerformingJob: 'Senior Software Engineer',
  };

  // Chart data
  const applicationsData = [
    { label: 'Mon', value: 12 },
    { label: 'Tue', value: 19 },
    { label: 'Wed', value: 15 },
    { label: 'Thu', value: 22 },
    { label: 'Fri', value: 18 },
    { label: 'Sat', value: 8 },
    { label: 'Sun', value: 5 },
  ];

  const viewsData = [
    { label: 'Week 1', value: 245 },
    { label: 'Week 2', value: 312 },
    { label: 'Week 3', value: 289 },
    { label: 'Week 4', value: 399 },
  ];

  const jobPerformanceData = [
    { label: 'SE', value: 245 },
    { label: 'PM', value: 189 },
    { label: 'UX', value: 156 },
    { label: 'DevOps', value: 134 },
  ];

  const maxApplications = Math.max(...applicationsData.map((d) => d.value));
  const maxViews = Math.max(...viewsData.map((d) => d.value));
  const maxJobViews = Math.max(...jobPerformanceData.map((d) => d.value));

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
              value={analyticsData.totalViews}
              change="+12%"
              trend="up"
              colors={themeColors}
            />
            <MetricCard
              icon="people"
              label="Applications"
              value={analyticsData.totalApplications}
              change="+8%"
              trend="up"
              colors={themeColors}
            />
            <MetricCard
              icon="work"
              label="Active Jobs"
              value={analyticsData.activeJobs}
              colors={themeColors}
            />
            <MetricCard
              icon="check-circle"
              label="Response Rate"
              value={analyticsData.responseRate}
              change="+5%"
              trend="up"
              colors={themeColors}
            />
          </View>
        </View>

        {/* Applications Chart */}
        <View style={styles.section}>
          <View style={styles.chartHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Applications This Week
            </Text>
            <View
              style={[
                styles.chartBadge,
                { backgroundColor: themeColors.primary + '20' },
              ]}
            >
              <MaterialIcons name="trending-up" size={14} color={themeColors.primary} />
              <Text style={[styles.chartBadgeText, { color: themeColors.primary }]}>
                +15% from last week
              </Text>
            </View>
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

        {/* Views Trend Chart */}
        <View style={styles.section}>
          <View style={styles.chartHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              Profile Views Trend
            </Text>
            <View
              style={[
                styles.chartBadge,
                { backgroundColor: '#4CAF50' + '20' },
              ]}
            >
              <MaterialIcons name="trending-up" size={14} color="#4CAF50" />
              <Text style={[styles.chartBadgeText, { color: '#4CAF50' }]}>
                Growing
              </Text>
            </View>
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

        {/* Job Performance Chart */}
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
                Improve Your Job Postings
              </Text>
              <Text style={[styles.insightText, { color: themeColors.textSecondary }]}>
                Adding salary information can increase applications by up to 30%
              </Text>
            </View>
          </View>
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
});
