/**
 * ZENITH - Accounts Management Screen
 * Manage multiple financial accounts
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  CreditCard,
  PiggyBank,
  Plus,
  TrendingUp,
  Trash2,
  Wallet,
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
  Account,
  ACCOUNT_TYPES,
  AccountType,
  formatCurrency,
  getAccountTypeConfig,
} from '@/lib/database.types';
import { createAccount, deleteAccount, getAccounts, updateAccount } from '@/lib/finance.service';

// Icon mapping
const AccountIcons: Record<string, any> = {
  Banknote,
  Building2,
  CreditCard,
  PiggyBank,
  TrendingUp,
  Wallet,
};

export default function AccountsScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // State
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state for modal
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<AccountType>('bank');
  const [formBalance, setFormBalance] = useState('');
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadAccounts = useCallback(async () => {
    try {
      const data = await getAccounts();
      setAccounts(data);
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadAccounts();
  };

  const resetForm = () => {
    setFormName('');
    setFormType('bank');
    setFormBalance('');
    setFormIsDefault(false);
  };

  const handleAddAccount = async () => {
    if (!formName.trim()) {
      Alert.alert('Error', 'Please enter an account name');
      return;
    }

    try {
      setIsSaving(true);
      const typeConfig = getAccountTypeConfig(formType);
      await createAccount({
        name: formName.trim(),
        type: formType,
        balance: parseFloat(formBalance) || 0,
        currency: 'INR',
        color: typeConfig.color,
        icon: typeConfig.icon,
        is_default: formIsDefault,
      });
      setShowAddModal(false);
      resetForm();
      loadAccounts();
    } catch (error) {
      console.error('Error creating account:', error);
      Alert.alert('Error', 'Failed to create account');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = (account: Account) => {
    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete "${account.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount(account.id);
              loadAccounts();
            } catch (error) {
              console.error('Error deleting account:', error);
              Alert.alert('Error', 'Failed to delete account');
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (account: Account) => {
    try {
      // Unset current default
      const currentDefault = accounts.find((a) => a.is_default);
      if (currentDefault) {
        await updateAccount(currentDefault.id, { is_default: false });
      }
      // Set new default
      await updateAccount(account.id, { is_default: true });
      loadAccounts();
    } catch (error) {
      console.error('Error setting default account:', error);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const AccountCard = ({ account }: { account: Account }) => {
    const typeConfig = getAccountTypeConfig(account.type);
    const IconComponent = AccountIcons[typeConfig.icon];

    return (
      <View
        style={[
          styles.accountCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.accountCardLeft}>
          <View style={[styles.accountIcon, { backgroundColor: `${typeConfig.color}15` }]}>
            <IconComponent size={24} color={typeConfig.color} />
          </View>
          <View style={styles.accountInfo}>
            <View style={styles.accountNameRow}>
              <Text style={[styles.accountName, { color: colors.text }]}>{account.name}</Text>
              {account.is_default && (
                <View style={[styles.defaultBadge, { backgroundColor: zenith.modules.finance.light }]}>
                  <Text style={[styles.defaultBadgeText, { color: zenith.modules.finance.primary }]}>
                    Default
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.accountType, { color: colors.textSecondary }]}>
              {typeConfig.label}
            </Text>
          </View>
        </View>
        <View style={styles.accountCardRight}>
          <Text
            style={[
              styles.accountBalance,
              { color: account.balance >= 0 ? colors.text : '#EF4444' },
            ]}
          >
            {formatCurrency(account.balance)}
          </Text>
          <View style={styles.accountActions}>
            {!account.is_default && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.iconBg }]}
                onPress={() => handleSetDefault(account)}
              >
                <Check size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#FEE2E2' }]}
              onPress={() => handleDeleteAccount(account)}
            >
              <Trash2 size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Accounts</Text>
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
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
        {/* Total Balance Card */}
        <LinearGradient
          colors={zenith.modules.finance.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.totalCard}
        >
          <Text style={styles.totalLabel}>Total Balance</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalBalance)}</Text>
          <Text style={styles.totalAccounts}>{accounts.length} accounts</Text>
        </LinearGradient>

        {/* Accounts List */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Accounts</Text>
        {accounts.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Wallet size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No accounts yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Add your first account to start tracking
            </Text>
          </View>
        ) : (
          accounts.map((account) => <AccountCard key={account.id} account={account} />)
        )}
      </ScrollView>

      {/* Add Account Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Account</Text>
              <TouchableOpacity onPress={() => { setShowAddModal(false); resetForm(); }}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Account Name */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Account Name</Text>
              <TextInput
                style={[
                  styles.textInput,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
                ]}
                placeholder="e.g., Main Bank Account"
                placeholderTextColor={colors.textTertiary}
                value={formName}
                onChangeText={setFormName}
              />

              {/* Account Type */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Account Type</Text>
              <View style={styles.typeGrid}>
                {ACCOUNT_TYPES.map((type) => {
                  const IconComponent = AccountIcons[type.icon];
                  const isSelected = formType === type.id;
                  return (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.typeChip,
                        { borderColor: colors.border },
                        isSelected && { borderColor: type.color, backgroundColor: `${type.color}15` },
                      ]}
                      onPress={() => setFormType(type.id)}
                    >
                      <IconComponent
                        size={20}
                        color={isSelected ? type.color : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.typeChipText,
                          { color: isSelected ? type.color : colors.text },
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Initial Balance */}
              <Text style={[styles.inputLabel, { color: colors.text }]}>Initial Balance</Text>
              <View style={[styles.balanceInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.currencyPrefix, { color: colors.textSecondary }]}>₹</Text>
                <TextInput
                  style={[styles.balanceTextInput, { color: colors.text }]}
                  placeholder="0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="decimal-pad"
                  value={formBalance}
                  onChangeText={setFormBalance}
                />
              </View>

              {/* Set as Default */}
              <TouchableOpacity
                style={styles.defaultToggle}
                onPress={() => setFormIsDefault(!formIsDefault)}
              >
                <View
                  style={[
                    styles.checkbox,
                    { borderColor: colors.border },
                    formIsDefault && { backgroundColor: zenith.modules.finance.primary, borderColor: zenith.modules.finance.primary },
                  ]}
                >
                  {formIsDefault && <Check size={14} color="#FFFFFF" />}
                </View>
                <Text style={[styles.defaultToggleText, { color: colors.text }]}>
                  Set as default account
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: zenith.modules.finance.primary }]}
              onPress={handleAddAccount}
              disabled={isSaving}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Creating...' : 'Create Account'}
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
  totalCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  totalAccounts: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  accountCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  accountType: {
    fontSize: 13,
    marginTop: 2,
  },
  accountCardRight: {
    alignItems: 'flex-end',
  },
  accountBalance: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  accountActions: {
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
    maxHeight: '80%',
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
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  typeChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  balanceInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  currencyPrefix: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  balanceTextInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 14,
  },
  defaultToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultToggleText: {
    fontSize: 15,
    fontWeight: '500',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
