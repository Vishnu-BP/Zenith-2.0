import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useStorageUsage } from '@/hooks/useStorageUsage';
import { SINGLE_USER_ID } from '@/lib/supabase';
import {
  Bell,
  ChevronRight,
  Code2,
  Database,
  Fingerprint,
  Github,
  GraduationCap,
  Heart,
  Linkedin,
  Mail,
  Moon,
  Phone,
  RefreshCw,
  Shield
} from 'lucide-react-native';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {

  const { theme, toggleTheme, colors } = useTheme();
  const isDark = theme === 'dark';

  // Biometric auth
  const {
    isBiometricAvailable,
    isBiometricEnabled,
    enableBiometric,
    disableBiometric
  } = useAuth();

  // Storage usage
  const { usage: storageUsage, isLoading: storageLoading, refresh: refreshStorage } = useStorageUsage();

  // Handle biometric toggle
  const handleBiometricToggle = async () => {
    if (isBiometricEnabled) {
      await disableBiometric();
    } else {
      await enableBiometric();
    }
  };

  // Get color based on usage percentage
  const getStorageColor = (percentage: number) => {
    if (percentage >= 90) return '#EF4444'; // Red
    if (percentage >= 70) return '#F59E0B'; // Yellow
    return '#10B981'; // Green
  };

  // Single-user app - no sign out needed
  
  const SectionItem = ({ icon: Icon, label, value, onPress, isToggle = false, color = '#000' }: any) => (
    <TouchableOpacity 
      style={[styles.item, { borderBottomColor: colors.border }]} 
      onPress={onPress} 
      disabled={isToggle} 
    >
      <View style={styles.itemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
          <Icon size={20} color={color} />
        </View>
        <Text style={[styles.itemLabel, { color: colors.text }]}>{label}</Text>
      </View>
      
      {isToggle ? (
        <Switch 
          value={value} 
          onValueChange={onPress}
          trackColor={{ false: '#767577', true: '#000' }}
          thumbColor={'#fff'}
        />
      ) : (
        <ChevronRight size={20} color={colors.subtext} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>

        {/* User Card */}
        <View style={[styles.userCard, { backgroundColor: colors.card }]}>
          <Image
            source={require('@/assets/images/Zenith logo.jpg')}
            style={styles.avatarImage}
          />
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>
              ZENITH Creator
            </Text>
            <Text style={[styles.userEmail, { color: colors.subtext }]}>
              {SINGLE_USER_ID}
            </Text>
          </View>
        </View>

        {/* STORAGE */}
        <Text style={styles.sectionHeader}>Storage</Text>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.storageContainer}>
            <View style={styles.storageHeader}>
              <View style={styles.itemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#3B82F615' }]}>
                  <Database size={20} color="#3B82F6" />
                </View>
                <Text style={[styles.itemLabel, { color: colors.text }]}>Supabase Storage</Text>
              </View>
              <TouchableOpacity onPress={refreshStorage} disabled={storageLoading}>
                {storageLoading ? (
                  <ActivityIndicator size="small" color="#3B82F6" />
                ) : (
                  <RefreshCw size={18} color={colors.subtext} />
                )}
              </TouchableOpacity>
            </View>

            {storageUsage && (
              <>
                <View style={styles.storageStats}>
                  <Text style={[styles.storageValue, { color: getStorageColor(storageUsage.percentage) }]}>
                    {storageUsage.totalMB.toFixed(2)} MB
                  </Text>
                  <Text style={[styles.storageLimit, { color: colors.subtext }]}>
                    / {storageUsage.limitMB} MB
                  </Text>
                </View>

                <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        backgroundColor: getStorageColor(storageUsage.percentage),
                        width: `${Math.min(storageUsage.percentage, 100)}%`,
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.storagePercent, { color: colors.subtext }]}>
                  {storageUsage.percentage}% used
                </Text>
              </>
            )}

            {!storageUsage && !storageLoading && (
              <Text style={[styles.storageError, { color: colors.subtext }]}>
                Unable to load storage info
              </Text>
            )}
          </View>
        </View>

        {/* SECURITY */}
        <Text style={styles.sectionHeader}>Security</Text>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          {isBiometricAvailable ? (
            <SectionItem
              icon={Fingerprint}
              label="Fingerprint Lock"
              isToggle
              value={isBiometricEnabled}
              onPress={handleBiometricToggle}
              color="#10B981"
            />
          ) : (
            <View style={[styles.item, { borderBottomColor: colors.border }]}>
              <View style={styles.itemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#10B98115' }]}>
                  <Fingerprint size={20} color="#10B981" />
                </View>
                <View>
                  <Text style={[styles.itemLabel, { color: colors.text }]}>Fingerprint Lock</Text>
                  <Text style={[styles.itemSubLabel, { color: colors.subtext }]}>Not available on this device</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* PREFERENCES */}
        <Text style={styles.sectionHeader}>Preferences</Text>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <SectionItem
            icon={Moon}
            label="Dark Mode"
            isToggle
            value={isDark}
            onPress={toggleTheme}
            color="#6366F1"
          />
           <SectionItem
            icon={Bell}
            label="Daily Reminders"
            isToggle
            value={true}
            onPress={() => {}}
            color="#F59E0B"
          />
        </View>

        {/* SUPPORT */}
        <Text style={styles.sectionHeader}>Support</Text>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <SectionItem
            icon={Heart}
            label="Rate App"
            onPress={() => Alert.alert('Thanks!', 'Rating feature coming soon.')}
            color="#EF4444"
          />
          <SectionItem
            icon={Mail}
            label="Contact Support"
            onPress={() => Alert.alert('Contact', 'vishnubp71@gmail.com')}
            color="#10B981"
          />
          <SectionItem
            icon={Shield}
            label="Privacy Policy"
            onPress={() => {}}
            color="#3B82F6"
          />
        </View>

        {/* DEVELOPER */}
        <Text style={styles.sectionHeader}>Developer</Text>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.developerCard}>
            <View style={[styles.developerAvatar, { backgroundColor: colors.iconBg }]}>
              <Code2 size={32} color="#8B5CF6" />
            </View>
            <Text style={[styles.developerName, { color: colors.text }]}>Vishnu B P</Text>
            <Text style={[styles.developerTitle, { color: colors.subtext }]}>
              Full Stack Developer & Data Engineer
            </Text>

            <View style={styles.developerInfo}>
              <View style={styles.developerRow}>
                <GraduationCap size={16} color="#3B82F6" />
                <Text style={[styles.developerText, { color: colors.subtext }]}>
                  B.E in Computer Science, VTU (2026)
                </Text>
              </View>
              <View style={styles.developerRow}>
                <Mail size={16} color="#10B981" />
                <Text style={[styles.developerText, { color: colors.subtext }]}>
                  vishnubp71@gmail.com
                </Text>
              </View>
              <View style={styles.developerRow}>
                <Phone size={16} color="#F59E0B" />
                <Text style={[styles.developerText, { color: colors.subtext }]}>
                  +91 8197697046
                </Text>
              </View>
            </View>

            <View style={styles.skillsContainer}>
              <Text style={[styles.skillsTitle, { color: colors.text }]}>Skills</Text>
              <View style={styles.skillsWrap}>
                {['React Native', 'Expo', 'Supabase', 'Python', 'TensorFlow', 'FastAPI', 'PostgreSQL', 'Node.js'].map((skill) => (
                  <View key={skill} style={[styles.skillBadge, { backgroundColor: `${colors.iconBg}` }]}>
                    <Text style={[styles.skillText, { color: colors.text }]}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.socialLinks}>
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#0A66C2' }]}
                onPress={() => Linking.openURL('https://linkedin.com/in/vishnubp')}
              >
                <Linkedin size={18} color="#fff" />
                <Text style={styles.socialButtonText}>LinkedIn</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: isDark ? '#fff' : '#24292e' }]}
                onPress={() => Linking.openURL('https://github.com/vishnubp')}
              >
                <Github size={18} color={isDark ? '#24292e' : '#fff'} />
                <Text style={[styles.socialButtonText, { color: isDark ? '#24292e' : '#fff' }]}>GitHub</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Text style={styles.versionText}>Tech Stack</Text>
        <Text style={styles.versionText}>React Native | Expo | Supabase | TypeScript</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 50 },
  headerTitle: { fontSize: 32, fontWeight: '800', marginBottom: 20 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16, backgroundColor: '#eee' },
  avatarPlaceholder: { width: 60, height: 60, borderRadius: 30, marginRight: 16, alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  userEmail: { fontSize: 14 },
  sectionHeader: { fontSize: 14, fontWeight: '600', color: '#999', marginBottom: 8, marginLeft: 4, textTransform: 'uppercase' },
  section: { borderRadius: 16, overflow: 'hidden', marginBottom: 24 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  itemLabel: { fontSize: 16, fontWeight: '500' },
  itemSubLabel: { fontSize: 12, marginTop: 2 },
  versionText: { textAlign: 'center', color: '#ccc', fontSize: 12, marginTop: 20 },
  // Storage styles
  storageContainer: { padding: 16 },
  storageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  storageStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  storageValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  storageLimit: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 4,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  storagePercent: {
    fontSize: 13,
    fontWeight: '500',
  },
  storageError: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 8,
  },
  // Developer styles
  developerCard: {
    padding: 20,
    alignItems: 'center',
  },
  developerAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  developerName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  developerTitle: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  developerInfo: {
    width: '100%',
    gap: 8,
    marginBottom: 16,
  },
  developerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  developerText: {
    fontSize: 14,
  },
  skillsContainer: {
    width: '100%',
    marginBottom: 16,
  },
  skillsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '500',
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  socialButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});