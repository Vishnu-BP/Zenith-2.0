/**
 * ZENITH - Finance Analytics Screen
 * Charts and insights for financial data
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Car,
  Film,
  Gift,
  GraduationCap,
  Heart,
  Laptop,
  MoreHorizontal,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Utensils,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import {
  formatCurrency,
  getCategoryConfig,
  TransactionCategory,
} from '@/lib/database.types';
import {
  getDailySpending,
  getIncomeVsExpense,
  getSpendingByCategory,
} from '@/lib/finance.service';

const screenWidth = Dimensions.get('window').width;

// Icon mapping
const CategoryIcons: Record<string, any> = {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  Heart,
  GraduationCap,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  MoreHorizontal,
};

type TimePeriod = 'week' | 'month' | 'year';

export default function FinanceAnalyticsScreen() {
  const { colors, zenith, isDark } = useTheme();
  const router = useRouter();

  // State
  const [period, setPeriod] = useState<TimePeriod>('month');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Data state
  const [incomeExpense, setIncomeExpense] = useState({ income: 0, expense: 0 });
  const [categorySpending, setCategorySpending] = useState<
    { category: TransactionCategory; total: number }[]
  >([]);
  const [dailySpending, setDailySpending] = useState<{ date: string; amount: number }[]>([]);

  const getDateRange = (p: TimePeriod): { startDate: string; endDate: string } => {
    const now = new Date();
    const endDate = now.toISOString().split('T')[0];
    let startDate: Date;

    switch (p) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate,
    };
  };

  const loadData = useCallback(async () => {
    try {
      const { startDate, endDate } = getDateRange(period);
      const days = period === 'week' ? 7 : period === 'month' ? 30 : 365;

      const [incExp, catSpend, daily] = await Promise.all([
        getIncomeVsExpense(startDate, endDate),
        getSpendingByCategory(startDate, endDate),
        getDailySpending(days),
      ]);

      setIncomeExpense(incExp);
      setCategorySpending(catSpend);
      setDailySpending(daily);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const netFlow = incomeExpense.income - incomeExpense.expense;
  const savingsRate =
    incomeExpense.income > 0
      ? ((incomeExpense.income - incomeExpense.expense) / incomeExpense.income) * 100
      : 0;

  // Prepare pie chart data
  const pieData = categorySpending.slice(0, 5).map((item) => {
    const config = getCategoryConfig(item.category);
    return {
      value: item.total,
      color: config.color,
      text: `${Math.round((item.total / incomeExpense.expense) * 100)}%`,
      label: config.label,
    };
  });

  // Prepare bar chart data for income vs expense
  const barData = [
    {
      value: incomeExpense.income,
      label: 'Income',
      frontColor: '#10B981',
      topLabelComponent: () => (
        <Text style={[styles.barLabel, { color: colors.text }]}>
          {formatCurrency(incomeExpense.income)}
        </Text>
      ),
    },
    {
      value: incomeExpense.expense,
      label: 'Expense',
      frontColor: '#EF4444',
      topLabelComponent: () => (
        <Text style={[styles.barLabel, { color: colors.text }]}>
          {formatCurrency(incomeExpense.expense)}
        </Text>
      ),
    },
  ];

  // Prepare line chart data for spending trend
  const lineData = dailySpending.slice(-7).map((item, index) => ({
    value: item.amount,
    label: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
    dataPointText: index === dailySpending.slice(-7).length - 1 ? formatCurrency(item.amount) : '',
  }));

  const maxSpending = Math.max(...dailySpending.map((d) => d.amount), 1);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.iconBg }]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
        <TouchableOpacity
          onPress={handleRefresh}
          style={[styles.refreshButton, { backgroundColor: colors.iconBg }]}
        >
          <RefreshCw size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Period Selector */}
        <View style={[styles.periodSelector, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {(['week', 'month', 'year'] as TimePeriod[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodButton,
                period === p && { backgroundColor: zenith.modules.finance.primary },
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  { color: period === p ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {p === 'week' ? 'Week' : p === 'month' ? 'Month' : 'Year'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <LinearGradient
            colors={['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <ArrowUp size={20} color="rgba(255,255,255,0.9)" />
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={styles.summaryValue}>{formatCurrency(incomeExpense.income)}</Text>
          </LinearGradient>

          <LinearGradient
            colors={['#EF4444', '#DC2626']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <ArrowDown size={20} color="rgba(255,255,255,0.9)" />
            <Text style={styles.summaryLabel}>Expense</Text>
            <Text style={styles.summaryValue}>{formatCurrency(incomeExpense.expense)}</Text>
          </LinearGradient>
        </View>

        {/* Net Flow Card */}
        <View style={[styles.netFlowCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.netFlowLeft}>
            <View
              style={[
                styles.netFlowIcon,
                { backgroundColor: netFlow >= 0 ? '#D1FAE5' : '#FEE2E2' },
              ]}
            >
              {netFlow >= 0 ? (
                <TrendingUp size={22} color="#10B981" />
              ) : (
                <TrendingDown size={22} color="#EF4444" />
              )}
            </View>
            <View>
              <Text style={[styles.netFlowLabel, { color: colors.textSecondary }]}>
                Net Cash Flow
              </Text>
              <Text
                style={[
                  styles.netFlowValue,
                  { color: netFlow >= 0 ? '#10B981' : '#EF4444' },
                ]}
              >
                {netFlow >= 0 ? '+' : ''}{formatCurrency(netFlow)}
              </Text>
            </View>
          </View>
          <View style={styles.savingsRateBox}>
            <Text style={[styles.savingsRateValue, { color: colors.text }]}>
              {savingsRate.toFixed(1)}%
            </Text>
            <Text style={[styles.savingsRateLabel, { color: colors.textSecondary }]}>
              Savings
            </Text>
          </View>
        </View>

        {/* Income vs Expense Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Income vs Expense</Text>
          <View style={styles.chartContainer}>
            <BarChart
              data={barData}
              barWidth={screenWidth * 0.25}
              spacing={screenWidth * 0.1}
              roundedTop
              roundedBottom
              hideRules
              xAxisThickness={0}
              yAxisThickness={0}
              yAxisTextStyle={{ color: colors.textSecondary }}
              noOfSections={4}
              maxValue={Math.max(incomeExpense.income, incomeExpense.expense) * 1.2 || 1000}
              isAnimated
              barBorderRadius={8}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 12 }}
            />
          </View>
        </View>

        {/* Spending Trend */}
        {dailySpending.length > 0 && (
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Spending Trend</Text>
            <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
              Last 7 days
            </Text>
            <View style={styles.chartContainer}>
              <LineChart
                data={lineData}
                height={150}
                width={screenWidth - 80}
                spacing={40}
                color={zenith.modules.finance.primary}
                thickness={3}
                startFillColor={`${zenith.modules.finance.primary}40`}
                endFillColor={`${zenith.modules.finance.primary}05`}
                startOpacity={0.8}
                endOpacity={0.1}
                areaChart
                hideRules
                hideYAxisText
                yAxisThickness={0}
                xAxisThickness={0}
                curved
                isAnimated
                dataPointsColor={zenith.modules.finance.primary}
                dataPointsRadius={4}
                xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
                maxValue={maxSpending * 1.2}
              />
            </View>
          </View>
        )}

        {/* Spending by Category */}
        {categorySpending.length > 0 && (
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Spending by Category</Text>
            <View style={styles.pieContainer}>
              <PieChart
                data={pieData}
                donut
                radius={80}
                innerRadius={50}
                innerCircleColor={colors.card}
                centerLabelComponent={() => (
                  <View style={styles.pieCenterLabel}>
                    <Text style={[styles.pieCenterValue, { color: colors.text }]}>
                      {formatCurrency(incomeExpense.expense)}
                    </Text>
                    <Text style={[styles.pieCenterText, { color: colors.textSecondary }]}>
                      Total
                    </Text>
                  </View>
                )}
              />
            </View>
            {/* Category Legend */}
            <View style={styles.legendContainer}>
              {categorySpending.slice(0, 5).map((item) => {
                const config = getCategoryConfig(item.category);
                const IconComponent = CategoryIcons[config.icon];
                const percentage = (item.total / incomeExpense.expense) * 100;

                return (
                  <View key={item.category} style={styles.legendItem}>
                    <View style={styles.legendLeft}>
                      <View style={[styles.legendDot, { backgroundColor: config.color }]} />
                      <IconComponent size={16} color={config.color} />
                      <Text style={[styles.legendLabel, { color: colors.text }]}>
                        {config.label}
                      </Text>
                    </View>
                    <View style={styles.legendRight}>
                      <Text style={[styles.legendValue, { color: colors.text }]}>
                        {formatCurrency(item.total)}
                      </Text>
                      <Text style={[styles.legendPercent, { color: colors.textSecondary }]}>
                        {percentage.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Insights */}
        <View style={[styles.insightsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.insightsTitle, { color: colors.text }]}>Insights</Text>

          {categorySpending.length > 0 && (
            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: '#FEF3C7' }]}>
                <TrendingUp size={18} color="#F59E0B" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightText, { color: colors.text }]}>
                  Your highest spending category is{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {getCategoryConfig(categorySpending[0].category).label}
                  </Text>
                </Text>
                <Text style={[styles.insightSubtext, { color: colors.textSecondary }]}>
                  {formatCurrency(categorySpending[0].total)} this {period}
                </Text>
              </View>
            </View>
          )}

          {savingsRate > 0 && (
            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: '#D1FAE5' }]}>
                <ArrowUp size={18} color="#10B981" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightText, { color: colors.text }]}>
                  You&apos;re saving <Text style={{ fontWeight: '700' }}>{savingsRate.toFixed(1)}%</Text> of
                  your income
                </Text>
                <Text style={[styles.insightSubtext, { color: colors.textSecondary }]}>
                  {savingsRate >= 20 ? 'Great job! Keep it up.' : 'Try to save at least 20%.'}
                </Text>
              </View>
            </View>
          )}

          {savingsRate < 0 && (
            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: '#FEE2E2' }]}>
                <ArrowDown size={18} color="#EF4444" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightText, { color: colors.text }]}>
                  You&apos;re spending more than you earn
                </Text>
                <Text style={[styles.insightSubtext, { color: colors.textSecondary }]}>
                  Consider reviewing your expenses.
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  periodSelector: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  netFlowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  netFlowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  netFlowIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  netFlowLabel: {
    fontSize: 13,
    marginBottom: 2,
  },
  netFlowValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  savingsRateBox: {
    alignItems: 'flex-end',
  },
  savingsRateValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  savingsRateLabel: {
    fontSize: 12,
  },
  chartCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  pieCenterLabel: {
    alignItems: 'center',
  },
  pieCenterValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  pieCenterText: {
    fontSize: 11,
  },
  legendContainer: {
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 14,
  },
  legendRight: {
    alignItems: 'flex-end',
  },
  legendValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  legendPercent: {
    fontSize: 12,
  },
  insightsCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  insightsTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: {
    flex: 1,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 2,
  },
  insightSubtext: {
    fontSize: 13,
  },
});
