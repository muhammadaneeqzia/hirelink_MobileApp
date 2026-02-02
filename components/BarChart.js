// BarChart.js - Simple bar chart component
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function BarChart({ data, maxValue, colors }) {
  const maxBarHeight = 120;

  const getBarHeight = (value) => {
    if (!maxValue || maxValue === 0) return 0;
    return (value / maxValue) * maxBarHeight;
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        {data.map((item, index) => {
          const barHeight = getBarHeight(item.value);
          return (
            <View key={index} style={styles.barWrapper}>
              <View style={styles.barContainer}>
                {barHeight > 0 && (
                  <Text style={[styles.barValue, { color: colors.text }]}>
                    {item.value}
                  </Text>
                )}
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, 4),
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 160,
    paddingHorizontal: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  barContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    minHeight: 120,
  },
  bar: {
    width: '80%',
    borderRadius: 4,
    minHeight: 4,
  },
  barValue: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
});
