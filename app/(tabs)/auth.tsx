  import React, { useState } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  ToastAndroid,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Home() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const showToast = (message: string) => {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("Validation", message);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setUsername("");
    setEmail("");
    setPassword("");
  };

  const handleAuth = async () => {
    if (isLogin) {
      if (!(email || username)) {
        showToast("Enter username or email");
        return;
      }
      if (!password) {
        showToast("Enter password");
        return;
      }
      try {
        const stored = await AsyncStorage.getItem("@upreso_user");
        if (!stored) {
          showToast("No account found. Please sign up.");
          return;
        }
        const user = JSON.parse(stored);
        const identifier = (email || username).trim().toLowerCase();
        const matchId = (user.email || "").toLowerCase() === identifier || (user.username || "").toLowerCase() === identifier;
        const matchPw = user.password === password;
        if (!matchId) {
          showToast("User not found");
          return;
        }
        if (!matchPw) {
          showToast("Incorrect password");
          return;
        }
        showToast("Login successful");
      } catch (e) {
        showToast("Something went wrong. Try again");
        return;
      }
    } else {
      if (!username) {
        showToast("Enter username");
        return;
      }
      if (!email) {
        showToast("Enter email");
        return;
      }
      if (!password) {
        showToast("Enter password");
        return;
      }
      try {
        const user = { username: username.trim(), email: email.trim(), password };
        await AsyncStorage.setItem("@upreso_user", JSON.stringify(user));
        showToast("Account created");
      } catch (e) {
        showToast("Failed to save account");
        return;
      }
    }
    // Navigate to /home inside the (tabs) group
    router.replace("/(tabs)/home");
  };

    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        
        <Text style={styles.logo}>Upreso</Text>
        <Text style={styles.subtitle}>
          {isLogin ? "Welcome back " : "Create your account "}
        </Text>

        <View style={styles.inputContainer}>
          {!isLogin && (
            <TextInput
              placeholder="Username"
              placeholderTextColor="#777"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
            />
          )}

          {isLogin ? (
            <TextInput
              placeholder="Username or Email"
              placeholderTextColor="#777"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
            />
          ) : (
            <TextInput
              placeholder="Email"
              placeholderTextColor="#777"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          )}

          <TextInput
            placeholder="Password"
            placeholderTextColor="#777"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={handleAuth}>
          <Text style={styles.buttonText}>
            {isLogin ? "Login" : "Sign Up"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={toggleMode} activeOpacity={0.6}>
          <Text style={styles.toggleText}>
            {isLogin
              ? "New here? Create an account"
              : "Already have an account? Login"}
          </Text>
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
      paddingHorizontal: 25,
    },
    logo: {
      color: "#fff",
      fontSize: 40,
      fontFamily: "monospace",
      fontWeight: "bold",
      marginBottom: 10,
    },
    subtitle: {
      color: "#aaa",
      fontSize: 14,
      fontFamily: "monospace",
      marginBottom: 30,
    },
    inputContainer: {
      width: "100%",
    },
    input: {
      width: "100%",
      backgroundColor: "#111",
      color: "#fff",
      fontFamily: "monospace",
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 15,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: "#222",
    },
    button: {
      backgroundColor: "#fff",
      paddingVertical: 14,
      paddingHorizontal: 50,
      borderRadius: 30,
      marginTop: 10,
      marginBottom: 15,
    },
    buttonText: {
      color: "#000000",
      fontSize: 16,
      fontFamily: "monospace",
      fontWeight: "bold",
    },
    toggleText: {
      color: "#ffffff",
      fontSize: 13,
      fontFamily: "monospace",
    },
  });
