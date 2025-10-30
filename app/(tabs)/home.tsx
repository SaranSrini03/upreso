import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView } from "react-native";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Text style={styles.logo}>Upreso</Text>
      <Text style={styles.welcome}>Good to see you again 👋</Text>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={{ alignItems: "center", paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.card} activeOpacity={0.8}>
          <Text style={styles.cardTitle}>📍 Set Location Alarm</Text>
          <Text style={styles.cardDesc}>
            Choose your destination and get an alert when you reach.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} activeOpacity={0.8}>
          <Text style={styles.cardTitle}>🕒 Recent Places</Text>
          <Text style={styles.cardDesc}>
            View and manage places you’ve set alarms for.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} activeOpacity={0.8}>
          <Text style={styles.cardTitle}>⚙️ Settings</Text>
          <Text style={styles.cardDesc}>
            Manage app preferences, notifications, and privacy.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={() => router.replace("/(tabs)/auth")}
        >
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    paddingTop: 60,
  },
  logo: {
    color: "#fff",
    fontSize: 36,
    fontFamily: "monospace",
    fontWeight: "bold",
    letterSpacing: 2,
  },
  welcome: {
    color: "#aaa",
    fontFamily: "monospace",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 24,
  },
  scrollContainer: {
    width: "100%",
  },
  card: {
    width: "85%",
    backgroundColor: "#111",
    borderRadius: 12,
    paddingVertical: 22,
    paddingHorizontal: 20,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#222",
    shadowColor: "#fff",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "monospace",
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardDesc: {
    color: "#888",
    fontSize: 13,
    fontFamily: "monospace",
    lineHeight: 18,
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 30,
  },
  logoutText: {
    color: "#000",
    fontSize: 16,
    fontFamily: "monospace",
    fontWeight: "bold",
  },
});
