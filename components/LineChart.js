// LineChart.js - Simple line chart component
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function LineChart({ data, maxValue, colors }) {
  const chartHeight = 120;
  const chartWidth = width - 80;
  const pointRadius = 4;

  // Handle edge cases
  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
          No data available
        </Text>
      </View>
    );
  }

  const safeMaxValue = maxValue || Math.max(...data.map(d => d.value || 0), 1);

  const getYPosition = (value) => {
    if (!safeMaxValue || safeMaxValue === 0) return chartHeight;
    return chartHeight - (value / safeMaxValue) * chartHeight;
  };

  const getXPosition = (index) => {
    if (data.length === 1) return chartWidth / 2;
    return (index / (data.length - 1)) * chartWidth;
  };

  return (
    <View style={styles.container}>
      <View style={[styles.chartContainer, { height: chartHeight + 40 }]}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          {[safeMaxValue, safeMaxValue * 0.75, safeMaxValue * 0.5, safeMaxValue * 0.25, 0].map(
            (value, index) => (
              <Text
                key={index}
                style={[
                  styles.yAxisLabel,
                  { color: colors.textTertiary || colors.textSecondary },
                  { bottom: (index * chartHeight) / 4 },
                ]}
              >
                {Math.round(value)}
              </Text>
            )
          )}
        </View>

        {/* Chart area */}
        <View style={[styles.chartArea, { width: chartWidth, height: chartHeight }]}>
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((index) => (
            <View
              key={index}
              style={[
                styles.gridLine,
                {
                  backgroundColor: colors.border,
                  bottom: (index * chartHeight) / 4,
                },
              ]}
            />
          ))}

          {/* Data points and line */}
          <View style={styles.dataContainer}>
            {data.map((item, index) => {
              const x = getXPosition(index);
              const y = getYPosition(item.value || 0);
              return (
                <View
                  key={index}
                  style={[
                    styles.point,
                    {
                      left: x - pointRadius,
                      bottom: y - pointRadius,
                      backgroundColor: colors.primary,
                      borderColor: colors.background,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.pointInner,
                      { backgroundColor: colors.primary },
                    ]}
                  />
                </View>
              );
            })}

            {/* Connecting lines */}
            {data.length > 1 && data.map((item, index) => {
              if (index === data.length - 1) return null;
              const x1 = getXPosition(index);
              const y1 = getYPosition(item.value || 0);
              const x2 = getXPosition(index + 1);
              const y2 = getYPosition(data[index + 1].value || 0);
              const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
              const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

              return (
                <View
                  key={`line-${index}`}
                  style={[
                    styles.line,
                    {
                      left: x1,
                      bottom: y1,
                      width: length,
                      transform: [{ rotate: `${angle}deg` }],
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
      </View>

      {/* X-axis labels */}
      <View style={styles.xAxis}>
        {data.map((item, index) => (
          <Text
            key={index}
            style={[
              styles.xAxisLabel,
              { color: colors.textSecondary },
              { width: chartWidth / data.length },
            ]}
            numberOfLines={1}
          >
            {item.label || ''}
          </Text>
        ))}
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
    position: 'relative',
  },
  yAxis: {
    width: 30,
    position: 'relative',
  },
  yAxisLabel: {
    position: 'absolute',
    fontSize: 10,
    right: 4,
  },
  chartArea: {
    position: 'relative',
    marginLeft: 8,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.3,
  },
  dataContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  point: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  line: {
    position: 'absolute',
    height: 2,
  },
  xAxis: {
    flexDirection: 'row',
    marginTop: 8,
    marginLeft: 38,
    paddingHorizontal: 4,
  },
  xAxisLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
});
