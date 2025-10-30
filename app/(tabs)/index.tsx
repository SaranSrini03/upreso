import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from "react-native";
import { useRouter } from "expo-router";

export default function Index() {
  const router = useRouter(); // 👈 for navigation

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Text style={styles.title}>Welcome to</Text>
      <Text style={styles.logo}>Upreso</Text>

      <Text style={styles.subtitle}>
        A location-based alarm app that wakes you right where you need to be.
      </Text>

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={() => router.push("/auth")} // 👈 Navigate to /home
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    color: "#bbb",
    fontSize: 20,
    fontFamily: "monospace",
    marginBottom: 4,
  },
  logo: {
    color: "#fff",
    fontSize: 48,
    fontFamily: "monospace",
    fontWeight: "bold",
    letterSpacing: 2,
  },
  subtitle: {
    color: "#888",
    fontSize: 14,
    fontFamily: "monospace",
    marginTop: 12,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
  },
  button: {
    marginTop: 40,
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: "#fff",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: "#000",
    fontSize: 16,
    fontFamily: "monospace",
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
