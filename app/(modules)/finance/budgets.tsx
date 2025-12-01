/**
 * ZENITH - Budgets Management Screen
 * Set and track spending limits by category
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Car,
  Check,
  CreditCard,
  Edit3,
  Film,
  Gift,
  GraduationCap,
  Heart,
  Laptop,
  MoreHorizontal,
  PieChart,
  Plus,
  Receipt,
  ShoppingBag,
  Target,
  Trash2,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import {
  Budget,
  formatCurrency,
  getCategoryConfig,
  TRANSACTION_CATEGORIES,
  TransactionCategory,
} from '@/lib/database.types';
import {
  createBudget,
  deleteBudget,
  getBudgetProgress,
  updateBudget,
} from '@/lib/finance.service';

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

type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

interface BudgetWithProgress {
  budget: Budget;
  spent: number;
  percentage: number;
}

export default function BudgetsScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // State
  const [budgets, setBudgets] = useState<BudgetWithProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  // Form state for modal
  const [formCategory, setFormCategory] = useState<TransactionCategory>('food');
  const [formLimit, setFormLimit] = useState('');
  const [formPeriod, setFormPeriod] = useState<BudgetPeriod>('monthly');
  const [isSaving, setIsSaving] = useState(false);

  // Get expense-only categories (for budgets)
  const expenseCategories = TRANSACTION_CATEGORIES.filter(
    (c) => c.type === 'expense' || c.type === 'both'
  );

  const loadBudgets = useCallback(async () => {
    try {
      const data = await getBudgetProgress();
      setBudgets(data);
    } catch (error) {
      console.error('Error loading budgets:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadBudgets();
  };

  const resetForm = () => {
    setFormCategory('food');
    setFormLimit('');
    setFormPeriod('monthly');
    setEditingBudget(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (budget: Budget) => {
    setEditingBudget(budget);
    setFormCategory(budget.category);
    setFormLimit(budget.limit_amount.toString());
    setFormPeriod(budget.period);
    setShowAddModal(true);
  };

  const handleSaveBudget = async () => {
    if (!formLimit.trim() || parseFloat(formLimit) <= 0) {
      Alert.alert('Error', 'Please enter a valid budget limit');
      return;
    }

    try {
      setIsSaving(true);
      if (editingBudget) {
        await updateBudget(editingBudget.id, {
          category: formCategory,
          limit_amount: parseFloat(formLimit),
          period: formPeriod,
        });
      } else {
        // Check if budget already exists for this category
        const existing = budgets.find((b) => b.budget.category === formCategory);
        if (existing) {
          Alert.alert(
            'Budget Exists',
            `A budget for ${getCategoryConfig(formCategory).label} already exists. Would you like to update it?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Update',
                onPress: async () => {
                  await updateBudget(existing.budget.id, {
                    limit_amount: parseFloat(formLimit),
                    period: formPeriod,
                  });
                  setShowAddModal(false);
                  resetForm();
                  loadBudgets();
                },
              },
            ]
          );
          setIsSaving(false);
          return;
        }

        await createBudget({
          category: formCategory,
          limit_amount: parseFloat(formLimit),
          period: formPeriod,
          start_date: new Date().toISOString().split('T')[0],
        });
      }
      setShowAddModal(false);
      resetForm();
      loadBudgets();
    } catch (error) {
      console.error('Error saving budget:', error);
      Alert.alert('Error', 'Failed to save budget');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBudget = (budget: Budget) => {
    const categoryConfig = getCategoryConfig(budget.category);
    Alert.alert(
      'Delete Budget',
      `Are you sure you want to delete the budget for "${categoryConfig.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteBudget(budget.id);
              loadBudgets();
            } catch (error) {
              console.error('Error deleting budget:', error);
              Alert.alert('Error', 'Failed to delete budget');
            }
          },
        },
      ]
    );
  };

  const getPeriodLabel = (period: BudgetPeriod): string => {
    switch (period) {
      case 'weekly':
        return 'per week';
      case 'monthly':
        return 'per month';
      case 'yearly':
        return 'per year';
    }
  };

  const getStatusColor = (percentage: number): string => {
    if (percentage >= 100) return '#EF4444';
    if (percentage >= 80) return '#F59E0B';
    return '#10B981';
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.budget.limit_amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overBudgetCount = budgets.filter((b) => b.percentage >= 100).length;

  const BudgetCard = ({ item }: { item: BudgetWithProgress }) => {
    const categoryConfig = getCategoryConfig(item.budget.category);
    const IconComponent = CategoryIcons[categoryConfig.icon];
    const statusColor = getStatusColor(item.percentage);
    const remaining = item.budget.limit_amount - item.spent;

    return (
      <View
        style={[
          styles.budgetCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.budgetHeader}>
          <View style={styles.budgetHeaderLeft}>
            <View style={[styles.categoryIcon, { backgroundColor: `${categoryConfig.color}15` }]}>
              <IconComponent size={22} color={categoryConfig.color} />
            </View>
            <View>
              <Text style={[styles.categoryName, { color: colors.text }]}>
                {categoryConfig.label}
              </Text>
              <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>
                {getPeriodLabel(item.budget.period)}
              </Text>
            </View>
          </View>
          <View style={styles.budgetActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.iconBg }]}
              onPress={() => openEditModal(item.budget)}
            >
              <Edit3 size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#FEE2E2' }]}
              onPress={() => handleDeleteBudget(item.budget)}
            >
              <Trash2 size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: colors.iconBg }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: statusColor,
                  width: `${Math.min(item.percentage, 100)}%`,
                },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={[styles.spentLabel, { color: statusColor }]}>
              {formatCurrency(item.spent)}
            </Text>
            <Text style={[styles.limitLabel, { color: colors.textSecondary }]}>
              of {formatCurrency(item.budget.limit_amount)}
            </Text>
          </View>
        </View>

        {/* Status Footer */}
        <View style={styles.statusFooter}>
          {item.percentage >= 100 ? (
            <View style={styles.statusAlert}>
              <AlertCircle size={14} color="#EF4444" />
              <Text style={[styles.statusText, { color: '#EF4444' }]}>
                Over budget by {formatCurrency(Math.abs(remaining))}
              </Text>
            </View>
          ) : item.percentage >= 80 ? (
            <View style={styles.statusAlert}>
              <AlertCircle size={14} color="#F59E0B" />
              <Text style={[styles.statusText, { color: '#F59E0B' }]}>
                {formatCurrency(remaining)} remaining
              </Text>
            </View>
          ) : (
            <Text style={[styles.statusText, { color: colors.textSecondary }]}>
              {formatCurrency(remaining)} remaining
            </Text>
          )}
          <Text style={[styles.percentageText, { color: statusColor }]}>
            {Math.round(item.percentage)}%
          </Text>
        </View>
      </View>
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Budgets</Text>
        <TouchableOpacity
          onPress={openAddModal}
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
        {/* Overview Card */}
        <LinearGradient
          colors={zenith.modules.finance.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.overviewCard}
        >
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Target size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.overviewValue}>{formatCurrency(totalBudget)}</Text>
              <Text style={styles.overviewLabel}>Total Budget</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <CreditCard size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.overviewValue}>{formatCurrency(totalSpent)}</Text>
              <Text style={styles.overviewLabel}>Spent</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <AlertCircle size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.overviewValue}>{overBudgetCount}</Text>
              <Text style={styles.overviewLabel}>Over Budget</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Budgets List */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Budgets</Text>

        {budgets.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <PieChart size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No budgets set
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Create budgets to track your spending limits
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: zenith.modules.finance.light }]}
              onPress={openAddModal}
            >
              <Plus size={18} color={zenith.modules.finance.primary} />
              <Text style={[styles.emptyButtonText, { color: zenith.modules.finance.primary }]}>
                Add Budget
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          budgets.map((item) => <BudgetCard key={item.budget.id} item={item} />)
        )}

        {/* Tips Card */}
        {budgets.length > 0 && (
          <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Target size={24} color={zenith.modules.finance.primary} />
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, { color: colors.text }]}>Budget Tip</Text>
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                Try to keep your spending under 80% of your budget to have a safety buffer.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Budget Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingBudget ? 'Edit Budget' : 'Add Budget'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Category Selection */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Category</Text>
              <View style={styles.categoryGrid}>
                {expenseCategories.map((category) => {
                  const IconComponent = CategoryIcons[category.icon];
                  const isSelected = formCategory === category.id;
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryChip,
                        { borderColor: colors.border },
                        isSelected && {
                          borderColor: category.color,
                          backgroundColor: `${category.color}15`,
                        },
                      ]}
                      onPress={() => setFormCategory(category.id)}
                    >
                      <IconComponent
                        size={20}
                        color={isSelected ? category.color : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.categoryChipText,
                          { color: isSelected ? category.color : colors.text },
                        ]}
                        numberOfLines={1}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Budget Limit */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Budget Limit</Text>
              <View
                style={[
                  styles.amountInput,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.currencyPrefix, { color: colors.textSecondary }]}>₹</Text>
                <TextInput
                  style={[styles.amountTextInput, { color: colors.text }]}
                  placeholder="0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="decimal-pad"
                  value={formLimit}
                  onChangeText={setFormLimit}
                />
              </View>

              {/* Period Selection */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Period</Text>
              <View style={styles.periodRow}>
                {(['weekly', 'monthly', 'yearly'] as BudgetPeriod[]).map((period) => {
                  const isSelected = formPeriod === period;
                  return (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.periodChip,
                        { borderColor: colors.border },
                        isSelected && {
                          borderColor: zenith.modules.finance.primary,
                          backgroundColor: zenith.modules.finance.light,
                        },
                      ]}
                      onPress={() => setFormPeriod(period)}
                    >
                      <Text
                        style={[
                          styles.periodChipText,
                          {
                            color: isSelected
                              ? zenith.modules.finance.primary
                              : colors.text,
                          },
                        ]}
                      >
                        {period.charAt(0).toUpperCase() + period.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: zenith.modules.finance.primary }]}
              onPress={handleSaveBudget}
              disabled={isSaving}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Saving...' : editingBudget ? 'Update Budget' : 'Create Budget'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  addButton: {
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
  overviewCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  overviewValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  overviewLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  overviewDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  budgetCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  budgetHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  periodLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  budgetActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  spentLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  limitLabel: {
    fontSize: 14,
  },
  statusFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 13,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '700',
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
    marginBottom: 8,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 8,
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
    marginTop: 12,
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
    minWidth: '30%',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  amountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  currencyPrefix: {
    fontSize: 20,
    fontWeight: '600',
    marginRight: 8,
  },
  amountTextInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    paddingVertical: 14,
  },
  periodRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  periodChip: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  periodChipText: {
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
