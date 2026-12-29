
import { useState, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  Pressable
} from "react-native"

type Task = {
  id: string
  title: string
  completed: boolean
}

export default function Index() {
  const [task, setTask] = useState("")
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")
  const [filter, setFilter] = useState("All")

  // Load saved tasks
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const savedTasks = await AsyncStorage.getItem("My Tasks")

        if (savedTasks !== null) {
          setTasks(JSON.parse(savedTasks))
        }
      } catch (error) {
        console.log("Error loading tasks:", error)
      } finally {
        setIsLoaded(true)
      }
    }

    loadTasks()
  }, [])

  // Save tasks automatically
  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem("My Tasks", JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  // Statistics
  const completedCount = tasks.filter(item => item.completed).length
  const pendingCount = tasks.length - completedCount

  // Filter tasks
  const filteredTasks = tasks.filter(item => {
    if (filter === "Pending") return !item.completed
    if (filter === "Completed") return item.completed
    return true
  })

  // Add task
  const addTask = () => {
    if (task.trim() === "") return

    const newTask: Task = {
      id: Date.now().toString(),
      title: task.trim(),
      completed: false
    }

    setTasks([...tasks, newTask])
    setTask("")
  }

  // Complete or undo task
  const toggleTask = (id: string) => {
    setTasks(
      tasks.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    )
  }

  // Delete task
  const deleteTask = (id: string) => {
    setTasks(tasks.filter(item => item.id !== id))
  }

  // Start editing
  const startEditing = (item: Task) => {
    setEditingId(item.id)
    setEditText(item.title)
  }

  // Save edited task
  const saveEdit = () => {
    if (editText.trim() === "" || editingId === null) return

    setTasks(
      tasks.map(item =>
        item.id === editingId
          ? { ...item, title: editText.trim() }
          : item
      )
    )

    setEditingId(null)
    setEditText("")
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null)
    setEditText("")
  }

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>My Tasks</Text>
      <Text style={styles.title}>Stay Organized</Text>
      <Text style={styles.subtitle}>
        Keep track of your daily activities
      </Text>

      {/* Statistics */}
      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{tasks.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Add task */}
      <Text style={styles.sectionTitle}>Add a New Task</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter your task..."
          placeholderTextColor="#999"
          value={task}
          onChangeText={setTask}
        />

        <Pressable style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      {/* Task filters */}
      <Text style={styles.sectionTitle}>My Tasks</Text>

      <View style={styles.filterRow}>
        {["All", "Pending", "Completed"].map(item => (
          <Pressable
            key={item}
            style={[
              styles.filterButton,
              filter === item && styles.activeFilter
            ]}
            onPress={() => setFilter(item)}
          >
            <Text
              style={[
                styles.filterText,
                filter === item && styles.activeFilterText
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Task list */}
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          removeClippedSubviews={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No tasks to display.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
            {editingId === item.id ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.editInput}
                  value={editText}
                  onChangeText={setEditText}
                />

                <View style={styles.editActions}>
                  <Pressable onPress={saveEdit}>
                    <Text style={styles.saveText}>Save</Text>
                  </Pressable>

                  <Pressable onPress={cancelEdit}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <Pressable
                  style={styles.taskButton}
                  onPress={() => toggleTask(item.id)}
                >
                  <View
                    style={[
                      styles.checkCircle,
                      item.completed && styles.checkedCircle
                    ]}
                  >
                    {item.completed && (
                      <Text style={styles.checkMark}>✓</Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.taskText,
                      item.completed && styles.completedTask
                    ]}
                  >
                    {item.title}
                  </Text>
                </Pressable>

                <View style={styles.actionRow}>
                  <Pressable onPress={() => startEditing(item)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => deleteTask(item.id)}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        )}
      />
    </View>
  )
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8F6",
    paddingHorizontal: 20,
    paddingTop: 60
  },

  greeting: {
    fontSize: 17,
    color: "#6B8F85",
    fontWeight: "bold"
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#304A45",
    marginTop: 8
  },

  subtitle: {
    fontSize: 15,
    color: "#777",
    marginTop: 8,
    marginBottom: 28
  },

  stats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 20,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EDF1EE"
  },

  statNumber: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#304A45"
  },

  statLabel: {
    fontSize: 13,
    color: "#777",
    marginTop: 7
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#304A45",
    marginBottom: 14
  },

  inputRow: {
    flexDirection: "row",
    marginBottom: 28,
    gap: 10
  },

  input: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 16,
    borderRadius: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#EDF1EE"
  },

  addButton: {
    backgroundColor: "#477B6B",
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold"
  },

  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 8
  },

  filterButton: {
    backgroundColor: "#FFFFFF",
    flex: 1,
    alignItems: "center",
    paddingVertical: 13,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#EDF1EE"
  },

  activeFilter: {
    backgroundColor: "#477B6B",
    borderColor: "#477B6B"
  },

  filterText: {
    color: "#477B6B",
    fontSize: 13,
    fontWeight: "bold"
  },

  activeFilterText: {
    color: "#FFFFFF"
  },

  listContent: {
    paddingBottom: 30
  },

  taskItem: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#EDF1EE"
  },

  taskButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center"
  },

  checkCircle: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#6B8F85",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center"
  },

  checkedCircle: {
    backgroundColor: "#477B6B",
    borderColor: "#477B6B"
  },

  checkMark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold"
  },

  taskText: {
    fontSize: 15,
    color: "#333",
    flex: 1
  },

  completedTask: {
    textDecorationLine: "line-through",
    color: "#999"
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
    gap: 12
  },

  editText: {
    color: "#477B9B",
    fontSize: 13,
    fontWeight: "bold"
  },

  deleteText: {
    color: "#D9534F",
    fontSize: 13,
    fontWeight: "bold"
  },

  editContainer: {
    flex: 1
  },

  editInput: {
    backgroundColor: "#F5F8F6",
    borderWidth: 1,
    borderColor: "#6B8F85",
    borderRadius: 10,
    padding: 12,
    fontSize: 15
  },

  editActions: {
    flexDirection: "row",
    gap: 22,
    marginTop: 12
  },

  saveText: {
    color: "#477B6B",
    fontWeight: "bold"
  },

  cancelText: {
    color: "#D9534F",
    fontWeight: "bold"
  },

  emptyText: {
    color: "#999",
    textAlign: "center",
    marginTop: 25,
    fontSize: 14
  }
})
