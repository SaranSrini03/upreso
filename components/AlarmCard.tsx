import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

type Props = {
  name: string;
  latitude: number;
  longitude: number;
  onDelete?: () => void;
};

export default function AlarmCard({ name, latitude, longitude, onDelete }: Props) {
  return (
    <View style={styles.alarmCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.alarmName}>{name}</Text>
        <Text style={styles.alarmLocation}>
          📍 {latitude.toFixed(3)}, {longitude.toFixed(3)}
        </Text>
      </View>
      {!!onDelete && (
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} activeOpacity={0.8}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  alarmCard: {
    backgroundColor: "#111",
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 20,
    width: 320,
    borderWidth: 1,
    borderColor: "#222",
    flexDirection: "row",
    alignItems: "center",
  },
  alarmName: { color: "#fff", fontFamily: "monospace", fontSize: 16, fontWeight: "bold" },
  alarmLocation: { color: "#888", fontFamily: "monospace", fontSize: 13, marginTop: 4 },
  deleteBtn: {
    marginLeft: 12,
    backgroundColor: "#fff",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  deleteText: { color: "#000", fontFamily: "monospace", fontWeight: "bold", fontSize: 12 },
});
