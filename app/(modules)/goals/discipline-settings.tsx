/**
 * ZENITH - Discipline Settings Screen
 */
import { useRouter } from 'expo-router';
import { ArrowLeft, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDisciplineTasks } from '@/hooks/useDiscipline';
import { useTheme } from '@/context/ThemeContext';

export default function DisciplineSettingsScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { tasks, isLoading, addTask, removeTask, reorderTasks } = useDisciplineTasks();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    await addTask({
      title: newTaskTitle.trim(),
      order_index: tasks.length,
    });
    setNewTaskTitle('');
  };

  const handleRemoveTask = (id: string) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeTask(id) },
    ]);
  };
  
  const handleMoveTask = (index: number, direction: 'up' | 'down') => {
    const newTasks = [...tasks];
    const taskToMove = newTasks[index];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (swapIndex < 0 || swapIndex >= newTasks.length) return;

    newTasks[index] = newTasks[swapIndex];
    newTasks[swapIndex] = taskToMove;

    reorderTasks(newTasks);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.iconBg }]}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Manage Tasks</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={zenith.modules.goals.primary} style={{ marginTop: 50 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Discipline Tasks</Text>
          {tasks.map((task, index) => (
            <View key={task.id} style={[styles.taskItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
              <View style={styles.taskActions}>
                <TouchableOpacity onPress={() => handleMoveTask(index, 'up')} disabled={index === 0}>
                  <ArrowUp size={20} color={index === 0 ? colors.textSecondary : colors.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleMoveTask(index, 'down')} disabled={index === tasks.length - 1}>
                  <ArrowDown size={20} color={index === tasks.length - 1 ? colors.textSecondary : colors.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleRemoveTask(task.id)}>
                  <Trash2 size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          
          <View style={[styles.addTaskCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
             <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>Add New Task</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              placeholder="e.g., Meditate for 10 minutes"
              placeholderTextColor={colors.textSecondary}
            />
            <TouchableOpacity onPress={handleAddTask} style={[styles.addButton, { backgroundColor: zenith.modules.goals.primary }]}>
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Task</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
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
    gap: 16,
  },
  backButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  content: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  taskTitle: {
    fontSize: 16,
    flex: 1,
  },
  taskActions: {
    flexDirection: 'row',
    gap: 16,
  },
  addTaskCard: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  input: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

