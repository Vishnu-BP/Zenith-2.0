/**
 * ZENITH - Add Transaction Screen
 * Create new income/expense entries
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Briefcase,
  Building2,
  Calendar,
  Car,
  Check,
  CreditCard,
  Film,
  Gift,
  GraduationCap,
  Heart,
  Laptop,
  MoreHorizontal,
  PiggyBank,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
  Account,
  ACCOUNT_TYPES,
  TRANSACTION_CATEGORIES,
  TransactionCategory,
  TransactionType,
} from '@/lib/database.types';
import { createTransaction, getAccounts } from '@/lib/finance.service';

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

const AccountIcons: Record<string, any> = {
  Banknote,
  Building2,
  CreditCard,
  PiggyBank,
  TrendingUp,
  Wallet,
};

export default function AddTransactionScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // Form state
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('food');
  const [description, setDescription] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Data state
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch accounts on mount
  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setIsLoading(true);
      const data = await getAccounts();
      setAccounts(data);
      // Set default account
      const defaultAccount = data.find((a) => a.is_default) || data[0];
      if (defaultAccount) {
        setSelectedAccountId(defaultAccount.id);
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (!selectedAccountId) {
      Alert.alert('Error', 'Please select an account');
      return;
    }

    try {
      setIsSaving(true);
      await createTransaction({
        account_id: selectedAccountId,
        type,
        amount: parseFloat(amount),
        category,
        description: description.trim() || getCategoryLabel(category),
        date,
        is_recurring: false,
      });
      router.back();
    } catch (error) {
      console.error('Error saving transaction:', error);
      Alert.alert('Error', 'Failed to save transaction. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryLabel = (cat: TransactionCategory) => {
    return TRANSACTION_CATEGORIES.find((c) => c.id === cat)?.label || cat;
  };

  const filteredCategories = TRANSACTION_CATEGORIES.filter(
    (c) => c.type === type || c.type === 'both'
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Add Transaction</Text>
        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Type Selector */}
          <View style={[styles.typeSelector, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'expense' && { backgroundColor: '#FEE2E2' },
              ]}
              onPress={() => setType('expense')}
            >
              <ArrowUpRight
                size={20}
                color={type === 'expense' ? '#EF4444' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  { color: type === 'expense' ? '#EF4444' : colors.textSecondary },
                ]}
              >
                Expense
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'income' && { backgroundColor: '#D1FAE5' },
              ]}
              onPress={() => setType('income')}
            >
              <ArrowDownLeft
                size={20}
                color={type === 'income' ? '#10B981' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  { color: type === 'income' ? '#10B981' : colors.textSecondary },
                ]}
              >
                Income
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount Input */}
          <View style={styles.amountContainer}>
            <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.text }]}
              placeholder="0"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              autoFocus
            />
          </View>

          {/* Account Selector */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Account</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.accountScroll}
            contentContainerStyle={styles.accountList}
          >
            {accounts.map((account) => {
              const typeConfig = ACCOUNT_TYPES.find((t) => t.id === account.type);
              const IconComponent = AccountIcons[typeConfig?.icon || 'Wallet'];
              const isSelected = selectedAccountId === account.id;

              return (
                <TouchableOpacity
                  key={account.id}
                  style={[
                    styles.accountChip,
                    { borderColor: colors.border },
                    isSelected && { borderColor: zenith.modules.finance.primary, backgroundColor: zenith.modules.finance.light },
                  ]}
                  onPress={() => setSelectedAccountId(account.id)}
                >
                  <IconComponent
                    size={18}
                    color={isSelected ? zenith.modules.finance.primary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.accountChipText,
                      { color: isSelected ? zenith.modules.finance.primary : colors.text },
                    ]}
                  >
                    {account.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Category Selector */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Category</Text>
          <View style={styles.categoryGrid}>
            {filteredCategories.map((cat) => {
              const IconComponent = CategoryIcons[cat.icon];
              const isSelected = category === cat.id;

              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    { borderColor: colors.border },
                    isSelected && { borderColor: cat.color, backgroundColor: `${cat.color}15` },
                  ]}
                  onPress={() => setCategory(cat.id)}
                >
                  <View
                    style={[
                      styles.categoryIconContainer,
                      { backgroundColor: isSelected ? `${cat.color}25` : colors.iconBg },
                    ]}
                  >
                    <IconComponent size={18} color={isSelected ? cat.color : colors.textSecondary} />
                  </View>
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: isSelected ? cat.color : colors.text },
                    ]}
                    numberOfLines={1}
                  >
                    {cat.label}
                  </Text>
                  {isSelected && (
                    <View style={[styles.checkmark, { backgroundColor: cat.color }]}>
                      <Check size={12} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Description Input */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Description (Optional)</Text>
          <TextInput
            style={[
              styles.descriptionInput,
              { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
            ]}
            placeholder="Add a note..."
            placeholderTextColor={colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />

          {/* Date Selector */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Date</Text>
          <TouchableOpacity
            style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Calendar size={20} color={colors.textSecondary} />
            <Text style={[styles.dateText, { color: colors.text }]}>
              {new Date(date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Save Button */}
        <View style={[styles.footer, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                type === 'expense'
                  ? ['#EF4444', '#DC2626']
                  : ['#10B981', '#059669']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButtonGradient}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Saving...' : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  typeSelector: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  typeButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  currencySymbol: {
    fontSize: 40,
    fontWeight: '600',
    marginRight: 8,
  },
  amountInput: {
    fontSize: 56,
    fontWeight: '800',
    minWidth: 100,
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  accountScroll: {
    marginBottom: 24,
    marginHorizontal: -20,
  },
  accountList: {
    paddingHorizontal: 20,
    gap: 10,
  },
  accountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  accountChipText: {
    fontSize: 14,
    fontWeight: '500',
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
    gap: 8,
  },
  categoryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    maxWidth: 80,
  },
  checkmark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  descriptionInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    marginBottom: 24,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    marginBottom: 24,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
  },
  saveButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
