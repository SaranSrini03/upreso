import React from "react";
import { Modal, View, Text, TouchableOpacity, TextInput, StyleSheet } from "react-native";

type Props = {
  visible: boolean;
  alarmName: string;
  onChangeAlarmName: (v: string) => void;
  hasLocation: boolean;
  onOpenMap: () => void;
  onSubmit: () => void;
  onClose: () => void;
};

export default function AddAlarmModal({
  visible,
  alarmName,
  onChangeAlarmName,
  hasLocation,
  onOpenMap,
  onSubmit,
  onClose,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Add New Alarm</Text>

          <TextInput
            placeholder="Alarm Name"
            placeholderTextColor="#777"
            style={styles.input}
            value={alarmName}
            onChangeText={onChangeAlarmName}
          />

          <TouchableOpacity onPress={onOpenMap} style={styles.locationButton}>
            <Text style={styles.locationButtonText}>
              {hasLocation ? "📍 Location Selected" : "Select Location on Map"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addButton} activeOpacity={0.8} onPress={onSubmit}>
            <Text style={styles.addButtonText}>Set Alarm</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" },
  modalContainer: {
    backgroundColor: "#111",
    width: "85%",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  modalTitle: { color: "#fff", fontFamily: "monospace", fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  input: {
    width: "100%",
    backgroundColor: "#000",
    color: "#fff",
    fontFamily: "monospace",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#333",
  },
  locationButton: {
    backgroundColor: "#222",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: "100%",
    marginBottom: 15,
  },
  locationButtonText: { color: "#fff", textAlign: "center", fontFamily: "monospace" },
  addButton: { backgroundColor: "#fff", borderRadius: 8, paddingVertical: 12, paddingHorizontal: 40 },
  addButtonText: { color: "#000", fontFamily: "monospace", fontWeight: "bold", fontSize: 16 },
  cancelButton: { marginTop: 10 },
  cancelText: { color: "#aaa", fontFamily: "monospace", fontSize: 13 },
});
