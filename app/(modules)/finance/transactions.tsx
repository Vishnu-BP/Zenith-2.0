/**
 * ZENITH - Transaction Log Page
 * Comprehensive view of all transactions with filters and summaries
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Car,
  ChevronDown,
  Film,
  Filter,
  Gift,
  GraduationCap,
  Heart,
  Laptop,
  MoreHorizontal,
  Receipt,
  Search,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import {
  formatCurrency,
  getCategoryConfig,
  Transaction,
  TransactionCategory,
  TransactionType,
  TRANSACTION_CATEGORIES,
} from '@/lib/database.types';
import { useTransactions, useAccounts } from '@/hooks/useFinance';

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

type FilterType = 'all' | 'income' | 'expense';

interface TransactionSection {
  title: string;
  dayName: string;
  date: string;
  data: Transaction[];
  totalIncome: number;
  totalExpense: number;
}

export default function TransactionsLogScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // State
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterCategory, setFilterCategory] = useState<TransactionCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Hooks
  const { transactions, isLoading, refresh, incomeTotal, expenseTotal } = useTransactions();
  const { totalBalance } = useAccounts();

  // Refresh on focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Type filter
      if (filterType !== 'all' && t.type !== filterType) return false;

      // Category filter
      if (filterCategory && t.category !== filterCategory) return false;

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const categoryConfig = getCategoryConfig(t.category);
        return (
          t.description?.toLowerCase().includes(query) ||
          categoryConfig.label.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [transactions, filterType, filterCategory, searchQuery]);

  // Group transactions by date
  const groupedTransactions = useMemo((): TransactionSection[] => {
    const groups: Record<string, Transaction[]> = {};

    filteredTransactions.forEach((transaction) => {
      const dateKey = transaction.date.split('T')[0];
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(transaction);
    });

    // Sort dates descending and create sections
    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map((dateKey) => {
        const date = new Date(dateKey + 'T00:00:00');
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        let dayName: string;
        if (dateKey === today.toISOString().split('T')[0]) {
          dayName = 'Today';
        } else if (dateKey === yesterday.toISOString().split('T')[0]) {
          dayName = 'Yesterday';
        } else {
          dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        }

        const formattedDate = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
        });

        const dayTransactions = groups[dateKey];
        const totalIncome = dayTransactions
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = dayTransactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          title: `${dayName}, ${formattedDate}`,
          dayName,
          date: dateKey,
          data: dayTransactions,
          totalIncome,
          totalExpense,
        };
      });
  }, [filteredTransactions]);

  // Category spending summary
  const categorySpending = useMemo(() => {
    const spending: Record<TransactionCategory, { income: number; expense: number }> = {} as any;

    filteredTransactions.forEach((t) => {
      if (!spending[t.category]) {
        spending[t.category] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        spending[t.category].income += t.amount;
      } else {
        spending[t.category].expense += t.amount;
      }
    });

    return Object.entries(spending)
      .map(([category, totals]) => ({
        category: category as TransactionCategory,
        ...totals,
        net: totals.income - totals.expense,
      }))
      .sort((a, b) => b.expense - a.expense);
  }, [filteredTransactions]);

  // Filtered totals
  const filteredIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const clearFilters = () => {
    setFilterType('all');
    setFilterCategory(null);
    setSearchQuery('');
  };

  const hasActiveFilters = filterType !== 'all' || filterCategory !== null || searchQuery !== '';

  // Transaction Item
  const TransactionItem = ({ transaction }: { transaction: Transaction }) => {
    const categoryConfig = getCategoryConfig(transaction.category);
    const IconComponent = CategoryIcons[categoryConfig.icon];
    const isIncome = transaction.type === 'income';
    const time = new Date(transaction.date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return (
      <TouchableOpacity
        style={[styles.transactionItem, { backgroundColor: colors.card, borderColor: colors.border }]}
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
            {transaction.description || 'No description'}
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
          <Text style={[styles.transactionTime, { color: colors.textTertiary }]}>
            {time}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Section Header
  const SectionHeader = ({ section }: { section: TransactionSection }) => (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <View style={styles.sectionHeaderLeft}>
        <Calendar size={14} color={colors.textSecondary} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
      </View>
      <View style={styles.sectionHeaderRight}>
        {section.totalIncome > 0 && (
          <Text style={[styles.sectionIncome, { color: '#10B981' }]}>
            +{formatCurrency(section.totalIncome)}
          </Text>
        )}
        {section.totalExpense > 0 && (
          <Text style={[styles.sectionExpense, { color: '#EF4444' }]}>
            -{formatCurrency(section.totalExpense)}
          </Text>
        )}
      </View>
    </View>
  );

  // Filter Chip
  const FilterChip = ({
    label,
    active,
    onPress,
    color,
  }: {
    label: string;
    active: boolean;
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        {
          backgroundColor: active
            ? color || zenith.modules.finance.primary
            : colors.card,
          borderColor: active ? 'transparent' : colors.border,
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.filterChipText,
          { color: active ? '#FFFFFF' : colors.text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Category Modal
  const CategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Category</Text>
            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.categoryList}>
            <TouchableOpacity
              style={[
                styles.categoryItem,
                { borderBottomColor: colors.border },
                !filterCategory && { backgroundColor: `${zenith.modules.finance.primary}15` },
              ]}
              onPress={() => {
                setFilterCategory(null);
                setShowCategoryModal(false);
              }}
            >
              <View style={[styles.categoryIcon, { backgroundColor: colors.iconBg }]}>
                <Filter size={20} color={colors.text} />
              </View>
              <Text style={[styles.categoryLabel, { color: colors.text }]}>All Categories</Text>
            </TouchableOpacity>

            {TRANSACTION_CATEGORIES.map((cat) => {
              const Icon = CategoryIcons[cat.icon];
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    { borderBottomColor: colors.border },
                    filterCategory === cat.id && { backgroundColor: `${cat.color}15` },
                  ]}
                  onPress={() => {
                    setFilterCategory(cat.id);
                    setShowCategoryModal(false);
                  }}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: `${cat.color}15` }]}>
                    <Icon size={20} color={cat.color} />
                  </View>
                  <Text style={[styles.categoryLabel, { color: colors.text }]}>{cat.label}</Text>
                  <Text style={[styles.categoryType, { color: colors.textTertiary }]}>
                    {cat.type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Transactions</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {filteredTransactions.length} transactions
          </Text>
        </View>
      </View>

      {/* Summary Card */}
      <View style={styles.summaryContainer}>
        <LinearGradient
          colors={zenith.modules.finance.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.balanceRow}>
            <View>
              <Text style={styles.balanceLabel}>Overall Balance</Text>
              <Text style={styles.balanceAmount}>{formatCurrency(totalBalance)}</Text>
            </View>
            <Wallet size={32} color="rgba(255,255,255,0.5)" />
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <View style={styles.summaryIcon}>
                <ArrowDownLeft size={16} color="#10B981" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Credits</Text>
                <Text style={styles.summaryValue}>+{formatCurrency(filteredIncome)}</Text>
              </View>
            </View>
            <View style={styles.summaryItem}>
              <View style={styles.summaryIconExpense}>
                <ArrowUpRight size={16} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Debits</Text>
                <Text style={styles.summaryValue}>-{formatCurrency(filteredExpense)}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Row */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <FilterChip
            label="All"
            active={filterType === 'all'}
            onPress={() => setFilterType('all')}
          />
          <FilterChip
            label="Income"
            active={filterType === 'income'}
            onPress={() => setFilterType('income')}
            color="#10B981"
          />
          <FilterChip
            label="Expense"
            active={filterType === 'expense'}
            onPress={() => setFilterType('expense')}
            color="#EF4444"
          />

          <TouchableOpacity
            style={[
              styles.categoryFilterButton,
              {
                backgroundColor: filterCategory ? `${getCategoryConfig(filterCategory).color}15` : colors.card,
                borderColor: filterCategory ? getCategoryConfig(filterCategory).color : colors.border,
              },
            ]}
            onPress={() => setShowCategoryModal(true)}
          >
            <Text
              style={[
                styles.categoryFilterText,
                { color: filterCategory ? getCategoryConfig(filterCategory).color : colors.text },
              ]}
            >
              {filterCategory ? getCategoryConfig(filterCategory).label : 'Category'}
            </Text>
            <ChevronDown
              size={16}
              color={filterCategory ? getCategoryConfig(filterCategory).color : colors.textSecondary}
            />
          </TouchableOpacity>

          {hasActiveFilters && (
            <TouchableOpacity
              style={[styles.clearButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={clearFilters}
            >
              <X size={14} color={colors.textSecondary} />
              <Text style={[styles.clearButtonText, { color: colors.textSecondary }]}>Clear</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* Category Spending Summary */}
      {categorySpending.length > 0 && filterType !== 'income' && (
        <View style={styles.categorySummaryContainer}>
          <Text style={[styles.categorySummaryTitle, { color: colors.text }]}>
            Spending by Category
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categorySummaryRow}>
              {categorySpending.slice(0, 5).map((item) => {
                const config = getCategoryConfig(item.category);
                const Icon = CategoryIcons[config.icon];
                return (
                  <View
                    key={item.category}
                    style={[styles.categorySummaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.categorySummaryIcon, { backgroundColor: `${config.color}15` }]}>
                      <Icon size={18} color={config.color} />
                    </View>
                    <Text style={[styles.categorySummaryLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                      {config.label}
                    </Text>
                    <Text style={[styles.categorySummaryAmount, { color: '#EF4444' }]}>
                      -{formatCurrency(item.expense)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Transaction List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={zenith.modules.finance.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading transactions...
          </Text>
        </View>
      ) : filteredTransactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Wallet size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {hasActiveFilters ? 'No transactions match your filters' : 'No transactions yet'}
          </Text>
          {hasActiveFilters && (
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: zenith.modules.finance.light }]}
              onPress={clearFilters}
            >
              <Text style={[styles.emptyButtonText, { color: zenith.modules.finance.primary }]}>
                Clear Filters
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <SectionList
          sections={groupedTransactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem transaction={item} />}
          renderSectionHeader={({ section }) => <SectionHeader section={section as TransactionSection} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 4 }} />}
        />
      )}

      <CategoryModal />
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

  // Summary Card
  summaryContainer: { paddingHorizontal: 20, marginBottom: 16 },
  summaryCard: {
    borderRadius: 16,
    padding: 20,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconExpense: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Search Bar
  searchContainer: { paddingHorizontal: 20, marginBottom: 12 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },

  // Filters
  filterContainer: { marginBottom: 12 },
  filterScroll: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },

  // Category Summary
  categorySummaryContainer: {
    paddingLeft: 20,
    marginBottom: 12,
  },
  categorySummaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  categorySummaryRow: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 20,
  },
  categorySummaryCard: {
    width: 100,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  categorySummaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categorySummaryLabel: {
    fontSize: 11,
    marginBottom: 4,
    textAlign: 'center',
  },
  categorySummaryAmount: {
    fontSize: 13,
    fontWeight: '700',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    gap: 12,
  },
  sectionIncome: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionExpense: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Transaction Item
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  transactionIcon: {
    width: 44,
    height: 44,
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
  transactionTime: {
    fontSize: 12,
    marginTop: 2,
  },

  // List
  listContent: {
    paddingBottom: 40,
  },

  // Loading/Empty
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  emptyButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  categoryList: {
    padding: 10,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 4,
    gap: 12,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  categoryType: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
});
