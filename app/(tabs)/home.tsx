import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, FlatList, Alert, Vibration } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AlarmCard from "../../components/AlarmCard";
import AddAlarmModal from "../../components/AddAlarmModal";
import MapPicker from "../../components/MapPicker";
import * as Location from "expo-location";

export default function HomeScreen() {
  const [displayName, setDisplayName] = useState<string>("");
  const [modalVisible, setModalVisible] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);
  const [alarmName, setAlarmName] = useState("");
  const [alarms, setAlarms] = useState<any[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);

  // Load user and alarms
  useEffect(() => {
    const init = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("@upreso_user");
        const storedAlarms = await AsyncStorage.getItem("@upreso_alarms");

        if (storedUser) {
          const user = JSON.parse(storedUser);
          setDisplayName(user?.username || user?.email || "User");
        }
        if (storedAlarms) {
          setAlarms(JSON.parse(storedAlarms));
        }
      } catch {
        setDisplayName("User");
      }
    };
    init();
  }, []);

  // Save alarm
  const handleAddAlarm = async () => {
    if (!alarmName || !location) {
      Alert.alert("Missing info", "Please enter alarm name and choose a location.");
      return;
    }

    const newAlarm = { id: Date.now(), name: alarmName, location };
    const updated = [...alarms, newAlarm];
    setAlarms(updated);
    await AsyncStorage.setItem("@upreso_alarms", JSON.stringify(updated));

    setModalVisible(false);
    setAlarmName("");
    setLocation(null);
  };

  const handleDeleteAlarm = (id: number) => {
    Alert.alert(
      "Delete alarm",
      "Do you want to delete this alarm?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updated = alarms.filter((a) => a.id !== id);
            setAlarms(updated);
            await AsyncStorage.setItem("@upreso_alarms", JSON.stringify(updated));
          },
        },
      ]
    );
  };

  const handleMapSelect = (coord: { latitude: number; longitude: number }) => {
    setLocation(coord);
    setMapVisible(false);
  };

  // Haversine distance in meters
  const distanceMeters = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371000; // earth radius m
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Foreground geofencing: watch location and trigger alarms
  useEffect(() => {
    let mounted = true;
    const startWatch = async () => {
      // stop existing
      locationWatchRef.current?.remove();
      locationWatchRef.current = null;

      if (alarms.length === 0) return;

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      locationWatchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 2000, distanceInterval: 5 },
        async (pos: Location.LocationObject) => {
          if (!mounted) return;
          const { latitude: lat, longitude: lon } = pos.coords;
          // Check nearest alarm within radius
          const RADIUS_M = 150;
          const hit = alarms.find((a) => {
            const d = distanceMeters(lat, lon, a.location.latitude, a.location.longitude);
            return d <= RADIUS_M;
          });
          if (hit) {
            try {
              Vibration.vibrate([0, 500, 300, 500]);
              Alert.alert("Arrived", `You've reached ${hit.name}.`);
              const remaining = alarms.filter((a) => a.id !== hit.id);
              setAlarms(remaining);
              await AsyncStorage.setItem("@upreso_alarms", JSON.stringify(remaining));
            } catch {}
          }
        }
      );
    };
    startWatch();
    return () => {
      mounted = false;
      locationWatchRef.current?.remove();
      locationWatchRef.current = null;
    };
  }, [alarms]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Text style={styles.logo}>Upreso</Text>
      <Text style={styles.welcome}>
        Hi, <Text style={styles.highlight}>{displayName}</Text> 👋
      </Text>

      {/* Alarm list */}
      <FlatList
        data={alarms}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 100, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No alarms available</Text>
          </View>
        }
        renderItem={({ item }) => (
          <AlarmCard
            name={item.name}
            latitude={item.location.latitude}
            longitude={item.location.longitude}
            onDelete={() => handleDeleteAlarm(item.id)}
          />
        )}
      />

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

      {/* Add Alarm Modal */}
      <AddAlarmModal
        visible={modalVisible}
        alarmName={alarmName}
        onChangeAlarmName={setAlarmName}
        hasLocation={!!location}
        onOpenMap={() => setMapVisible(true)}
        onSubmit={handleAddAlarm}
        onClose={() => setModalVisible(false)}
      />

      {/* Map Picker */}
      <MapPicker
        visible={mapVisible}
        location={location}
        onSelect={handleMapSelect}
        onClose={() => setMapVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", alignItems: "center", paddingTop: 60 },
  logo: { color: "#fff", fontSize: 42, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 2 },
  welcome: { color: "#aaa", fontFamily: "monospace", fontSize: 16, marginTop: 10 },
  highlight: { color: "#fff", fontWeight: "bold" },

  fab: {
    position: "absolute",
    bottom: 40,
    right: 30,
    backgroundColor: "#fff",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  fabIcon: { color: "#000", fontSize: 36, lineHeight: 36 },
  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: "#777", fontFamily: "monospace" },
});
