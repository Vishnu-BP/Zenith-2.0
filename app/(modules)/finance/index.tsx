/**
 * ZENITH - Finance Module Dashboard
 * Track spending, manage accounts, budgets
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Car,
  CreditCard,
  Eye,
  EyeOff,
  Film,
  Gift,
  GraduationCap,
  Heart,
  Laptop,
  List,
  MoreHorizontal,
  PieChart,
  Plus,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { formatCurrency, getCategoryConfig, Transaction } from '@/lib/database.types';
import { useFinanceSummary } from '@/hooks/useFinance';

// Icon mapping for categories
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

export default function FinanceDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const [showBalance, setShowBalance] = useState(true);

  const {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    accountCount,
    recentTransactions,
    isLoading,
    refresh,
  } = useFinanceSummary();

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const QuickAction = ({
    icon: Icon,
    title,
    color,
    onPress,
  }: {
    icon: any;
    title: string;
    color: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.quickAction, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={22} color={color} />
      </View>
      <Text style={[styles.quickActionTitle, { color: colors.text }]}>{title}</Text>
    </TouchableOpacity>
  );

  const TransactionItem = ({ transaction }: { transaction: Transaction }) => {
    const categoryConfig = getCategoryConfig(transaction.category);
    const IconComponent = CategoryIcons[categoryConfig.icon];
    const isIncome = transaction.type === 'income';
    const formattedDate = new Date(transaction.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return (
      <TouchableOpacity
        style={[styles.transactionItem, { borderBottomColor: colors.border }]}
        activeOpacity={0.7}
      >
        <View style={[styles.transactionIcon, { backgroundColor: `${categoryConfig.color}15` }]}>
          <IconComponent size={20} color={categoryConfig.color} />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={[styles.transactionCategory, { color: colors.text }]}>
            {categoryConfig.label}
          </Text>
          <Text style={[styles.transactionDescription, { color: colors.textSecondary }]} numberOfLines={1}>
            {transaction.description || formattedDate}
          </Text>
        </View>
        <View style={styles.transactionAmountContainer}>
          <Text
            style={[
              styles.transactionAmount,
              { color: isIncome ? '#10B981' : '#EF4444' },
            ]}
          >
            {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
          </Text>
          <Text style={[styles.transactionDate, { color: colors.textTertiary }]}>
            {formattedDate}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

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
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Finance</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {accountCount} account{accountCount !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/finance/add-transaction')}
          style={[styles.addButton, { backgroundColor: zenith.modules.finance.primary }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Balance Card */}
        <LinearGradient
          colors={zenith.modules.finance.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <TouchableOpacity onPress={() => setShowBalance(!showBalance)}>
              {showBalance ? (
                <Eye size={20} color="rgba(255,255,255,0.8)" />
              ) : (
                <EyeOff size={20} color="rgba(255,255,255,0.8)" />
              )}
            </TouchableOpacity>
          </View>
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" style={{ marginVertical: 20 }} />
          ) : (
            <Text style={styles.balanceAmount}>
              {showBalance ? formatCurrency(totalBalance) : '••••••'}
            </Text>
          )}

          {/* Income/Expense Row */}
          <View style={styles.incomeExpenseRow}>
            <View style={styles.incomeExpenseItem}>
              <View style={styles.incomeIcon}>
                <ArrowDownLeft size={16} color="#10B981" />
              </View>
              <View>
                <Text style={styles.ieLabel}>Income</Text>
                <Text style={styles.ieAmount}>
                  {showBalance ? `+${formatCurrency(monthlyIncome)}` : '••••'}
                </Text>
              </View>
            </View>
            <View style={styles.incomeExpenseItem}>
              <View style={styles.expenseIcon}>
                <ArrowUpRight size={16} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.ieLabel}>Expense</Text>
                <Text style={styles.ieAmount}>
                  {showBalance ? `-${formatCurrency(monthlyExpense)}` : '••••'}
                </Text>
              </View>
            </View>
          </View>
          <Text style={styles.periodNote}>This month</Text>
        </LinearGradient>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.quickActionsRow}>
          <QuickAction
            icon={Plus}
            title="Add"
            color="#10B981"
            onPress={() => router.push('/(modules)/finance/add-transaction')}
          />
          <QuickAction
            icon={List}
            title="Log"
            color="#EC4899"
            onPress={() => router.push('/(modules)/finance/transactions')}
          />
          <QuickAction
            icon={CreditCard}
            title="Accounts"
            color="#3B82F6"
            onPress={() => router.push('/(modules)/finance/accounts')}
          />
          <QuickAction
            icon={TrendingUp}
            title="Analytics"
            color="#8B5CF6"
            onPress={() => router.push('/(modules)/finance/analytics')}
          />
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
            Recent Transactions
          </Text>
          {recentTransactions.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push('/(modules)/finance/transactions')}
            >
              <Text style={[styles.seeAllText, { color: zenith.modules.finance.primary }]}>
                See All
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator color={zenith.modules.finance.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading transactions...
            </Text>
          </View>
        ) : recentTransactions.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Wallet size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No transactions yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Tap + to add your first transaction
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: zenith.modules.finance.light }]}
              onPress={() => router.push('/(modules)/finance/add-transaction')}
            >
              <Plus size={18} color={zenith.modules.finance.primary} />
              <Text style={[styles.emptyButtonText, { color: zenith.modules.finance.primary }]}>
                Add Transaction
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.transactionsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {recentTransactions.map((transaction, index) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
          </View>
        )}

        {/* Money Tip */}
        <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TrendingUp size={24} color={zenith.modules.finance.primary} />
          <View style={styles.tipContent}>
            <Text style={[styles.tipTitle, { color: colors.text }]}>Money Tip</Text>
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              {monthlyExpense > monthlyIncome
                ? 'Your expenses exceed income this month. Review your spending!'
                : 'Track every expense to understand your spending patterns.'}
            </Text>
          </View>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSubtitle: { fontSize: 14 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  balanceCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  incomeExpenseRow: {
    flexDirection: 'row',
    gap: 12,
  },
  incomeExpenseItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  incomeIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ieLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  ieAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  periodNote: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  loadingCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  transactionsCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDescription: {
    fontSize: 13,
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  transactionDate: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 12,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
