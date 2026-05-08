import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, Alert, } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";

export default function Index() {
  const [task, setTask] = useState("");

  const [storedTasks, setStoredTasks] = useState<
    {
      id: string;
      title: string;
      completed: boolean;
    }[]
  >([]);

  // LOAD TASKS
  useEffect(() => {
    loadTasks();
  }, []);

  // SAVE TASKS
  useEffect(() => {
    saveTasks();
  }, [storedTasks]);

  // SAVE TO ASYNCSTORAGE
  const saveTasks = async () => {
    try {
      const jsonValue = JSON.stringify(storedTasks);

      await AsyncStorage.setItem(
        "TASKS",
        jsonValue
      );
    } catch (error) {
      console.log("Error saving tasks", error);
    }
  };

  // LOAD FROM ASYNCSTORAGE
  const loadTasks = async () => {
    try {
      const jsonValue =
        await AsyncStorage.getItem("TASKS");

      if (jsonValue !== null) {
        setStoredTasks(JSON.parse(jsonValue));
      }
    } catch (error) {
      console.log("Error loading tasks", error);
    }
  };

  // ADD TASK
  const addTask = () => {
    if (!task.trim()) {
      Alert.alert(
        "Empty Task",
        "Please enter a task"
      );

      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: task,
      completed: false,
    };

    setStoredTasks([newTask, ...storedTasks]);

    setTask("");
  };

  // TOGGLE TASK
  const toggleTask = (id: string) => {
    const updatedTasks = storedTasks.map((item) =>
      item.id === id
        ? {
            ...item,
            completed: !item.completed,
          }
        : item
    );

    setStoredTasks(updatedTasks);
  };

  // DELETE TASK
  const deleteTask = (id: string) => {
    Alert.alert(
      "Delete Task",
      "Are you sure you want to delete this task?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          onPress: () => {
            const filteredTasks =
              storedTasks.filter(
                (item) => item.id !== id
              );

            setStoredTasks(filteredTasks);
          },
        },
      ]
    );
  };

  // COMPLETE ALL TASKS
  const completeAllTasks = () => {
    const updatedTasks = storedTasks.map(
      (item) => ({
        ...item,
        completed: true,
      })
    );

    setStoredTasks(updatedTasks);
  };

  // DELETE COMPLETED TASKS
  const deleteCompletedTasks = () => {
    const filteredTasks = storedTasks.filter(
      (item) => !item.completed
    );

    setStoredTasks(filteredTasks);
  };

  // STATISTICS
  const completedTasks = storedTasks.filter(
    (item) => item.completed
  ).length;

  const pendingTasks =
    storedTasks.length - completedTasks;

  return (
    <View className="flex-1 bg-gray-100 px-5 pt-10">
      {/* TITLE */}
      <Text className="text-4xl font-bold text-center text-black mb-8">
        TaskFlow
      </Text>

      {/* INPUT */}
      <View className="flex-row items-center mb-6">
        <TextInput
          placeholder="Add Task"
          value={task}
          onChangeText={(text) => setTask(text)}
          className="flex-1 bg-white border border-black-200 rounded-2xl px-4 py-4 mr-3 text-base"
        />

        <Pressable
          onPress={addTask}
          className="bg-blue-500 px-5 py-4 rounded-2xl"
        >
          <Text className="text-white font-bold">
            Add
          </Text>
        </Pressable>
      </View>

      {/* STATISTICS */}
      <View className="bg-white rounded-2xl p-5 mb-6 border border-gray-200">
        <Text className="text-xl font-bold mb-4 text-gray-800">
          Task Statistics
        </Text>

        <Text className="text-base mb-1">
          Total Tasks: {storedTasks.length}
        </Text>

        <Text className="text-base mb-1 text-green-500">
          Completed Tasks: {completedTasks}
        </Text>

        <Text className="text-base text-red-500">
          Pending Tasks: {pendingTasks}
        </Text>
      </View>

      {/* BUTTONS */}
      <View className="flex-row mb-6">
        <Pressable
          onPress={completeAllTasks}
          className="flex-1 bg-green-500 py-4 rounded-2xl mr-2"
        >
          <Text className="text-center text-white font-bold">
            Complete All
          </Text>
        </Pressable>

        <Pressable
          onPress={deleteCompletedTasks}
          className="flex-1 bg-red-500 py-4 rounded-2xl ml-2"
        >
          <Text className="text-center text-white font-bold">
            Delete Completed
          </Text>
        </Pressable>
      </View>

      {/* EMPTY STATE */}
      {storedTasks.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Feather
            name="clipboard"
            size={70}
            color="black"
          />

          <Text className="text-2xl font-bold text-gray-700 mt-4">
            No Tasks Yet
          </Text>

          <Text className="text-gray-500 mt-2">
            Add your first task
          </Text>
        </View>
      ) : (
        <FlatList
          data={storedTasks}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              className={`flex-row items-center justify-between bg-white border border-gray-200 rounded-2xl p-4 mb-3 ${
                item.completed
                  ? "opacity-50"
                  : "opacity-100"
              }`}
            >
              <Pressable
                onPress={() =>
                  toggleTask(item.id)
                }
                className="flex-row items-center flex-1"
              >
                <View
                  className={`w-6 h-6 rounded-full border-2 mr-4 items-center justify-center ${
                    item.completed
                      ? "bg-green-500 border-green-500"
                      : "border-gray-400"
                  }`}
                >
                  {item.completed && (
                    <Feather
                      name="check"
                      size={14}
                      color="white"
                    />
                  )}
                </View>

                <Text
                  className={`text-base ${
                    item.completed
                      ? "line-through text-gray-500"
                      : "text-black"
                  }`}
                >
                  {item.title}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  deleteTask(item.id)
                }
              >
                <Feather
                  name="trash-2"
                  size={22}
                  color="red"
                />
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}