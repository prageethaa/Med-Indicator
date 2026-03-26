import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    ShowAlert: true,
   ShowPlaySound: true,
   ShowSetBadge: false,
  }),
} as any);

type Medicine = {
  id: string;
  name: string;
  time: string;
};

export default function HomeScreen() {
  const [medicine, setMedicine] = useState("");
  const [time, setTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [list, setList] = useState<Medicine[]>([]);

  useEffect(() => {
    Notifications.requestPermissionsAsync();

    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      const data = await AsyncStorage.getItem("medList");
      if (data) setList(JSON.parse(data));
    };
    loadData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("medList", JSON.stringify(list));
  }, [list]);

  const addMedicine = async () => {
    if (medicine === "") return;

    const formattedTime =
      time.getHours().toString().padStart(2, "0") +
      ":" +
      time.getMinutes().toString().padStart(2, "0");

    try {
      await Notifications.scheduleNotificationAsync({
  content: {
    title: "💊 Medicine Reminder",
    body: `Take ${medicine}`,
  },
  trigger: {
    type: "calendar",   
    hour: time.getHours(),
    minute: time.getMinutes(),
    repeats: true,
  } as any,
});
     
    } catch (e) {
      console.log("Notification failed:", e);
    }

    setList((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: medicine,
        time: formattedTime,
      },
    ]);

    setMedicine("");
  };

  const deleteMedicine = (id: string) => {
    setList((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💊 MEDICINE REMINDER</Text>

      <View style={styles.inputBox}>
        <TextInput
          style={styles.input}
          placeholder="Enter medicine..."
          value={medicine}
          onChangeText={setMedicine}
        />

        <TouchableOpacity
          style={styles.timeButton}
          onPress={() => setShowPicker(true)}
        >
          <Text style={{ color: "#fff" }}>⏱</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.addButton} onPress={addMedicine}>
          <Text style={styles.addText}>＋</Text>
        </TouchableOpacity>
      </View>

      {showPicker && (
        <DateTimePicker
          value={time}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={(event, selectedTime) => {
            setShowPicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.cardText}>{item.name}</Text>
              <Text style={styles.timeText}>⏰ {item.time}</Text>
            </View>

            <TouchableOpacity onPress={() => deleteMedicine(item.id)}>
              <Text style={styles.delete}>❌</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#a9b4c7",
    padding: 15,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 40,
    marginBottom: 20,
    textAlign: "center",
  },
  inputBox: {
    flexDirection: "row",
    backgroundColor: "#eee",
    borderRadius: 15,
    padding: 5,
    alignItems: "center",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    padding: 10,
  },
  timeButton: {
    backgroundColor: "#2196F3",
    padding: 10,
    borderRadius: 10,
    marginRight: 5,
  },
  addButton: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 12,
  },
  addText: {
    color: "#000000",
    fontSize: 18,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#d76161",
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
  },
  cardText: {
    fontSize: 16,
  },
  timeText: {
    fontSize: 12,
    color: "gray",
  },
  delete: {
    fontSize: 18,
    color: "red",
  },
});