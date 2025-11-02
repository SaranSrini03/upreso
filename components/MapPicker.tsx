import React, { useEffect, useRef, useState } from "react";
import { Modal, TouchableOpacity, Text, View, Animated, Easing } from "react-native";
import MapView, { Marker, MapPressEvent, Region } from "react-native-maps";
import * as Location from "expo-location";

type Props = {
  visible: boolean;
  location: { latitude: number; longitude: number } | null;
  onSelect: (coord: { latitude: number; longitude: number }) => void;
  onClose: () => void;
  initialRegion?: Region;
};

export default function MapPicker({ visible, location, onSelect, onClose, initialRegion }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const [userCoord, setUserCoord] = useState<{ latitude: number; longitude: number } | null>(null);
  const [live, setLive] = useState(false);
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 🔵 Smooth pulsing animation for GPS dot
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.6, duration: 1500, useNativeDriver: true, easing: Easing.linear }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true, easing: Easing.linear }),
      ])
    ).start();
  }, []);

  // Ask for permission & fetch current location
  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      if (!visible) return;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (!mounted) return;
      const coord = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setUserCoord(coord);
      mapRef.current?.animateToRegion(
        {
          latitude: coord.latitude,
          longitude: coord.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        },
        400
      );
    };
    setup();

    return () => {
      mounted = false;
      watchRef.current?.remove();
      watchRef.current = null;
      setLive(false);
    };
  }, [visible]);

  // Live tracking toggle
  const toggleLive = async () => {
    if (live) {
      watchRef.current?.remove();
      watchRef.current = null;
      setLive(false);
      return;
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;
    setLive(true);
    watchRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 2000, distanceInterval: 2 },
      (pos: Location.LocationObject) => {
        const coord = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setUserCoord(coord);
        mapRef.current?.animateToRegion(
          { latitude: coord.latitude, longitude: coord.longitude, latitudeDelta: 0.015, longitudeDelta: 0.015 },
          250
        );
      }
    );
  };

  // Move map to current location
  const centerOnUser = () => {
    if (!userCoord) return;
    mapRef.current?.animateToRegion(
      { latitude: userCoord.latitude, longitude: userCoord.longitude, latitudeDelta: 0.015, longitudeDelta: 0.015 },
      250
    );
  };

  // When map is pressed
  const handlePress = (e: MapPressEvent) => {
    onSelect(e.nativeEvent.coordinate);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={
          initialRegion ?? {
            latitude: 12.9716,
            longitude: 77.5946,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }
        }
        showsUserLocation={false}
        onPress={handlePress}
      >
        {/* Selected Alarm Marker */}
        {location && <Marker coordinate={location} pinColor="#ff5c5c" />}

        {/* Blue animated GPS dot */}
        {userCoord && (
          <Marker coordinate={userCoord}>
            <Animated.View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: "rgba(0,122,255,0.3)",
                justifyContent: "center",
                alignItems: "center",
                transform: [{ scale: pulseAnim }],
              }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  backgroundColor: "#007AFF",
                  borderRadius: 5,
                }}
              />
            </Animated.View>
          </Marker>
        )}
      </MapView>

      {/* 🧭 Floating Controls */}
      <TouchableOpacity
        style={{
          position: "absolute",
          top: 50,
          left: 20,
          backgroundColor: "rgba(0,0,0,0.7)",
          paddingHorizontal: 18,
          paddingVertical: 10,
          borderRadius: 10,
        }}
        onPress={onClose}
      >
        <Text style={{ color: "#fff", fontSize: 14 }}>✖ Close</Text>
      </TouchableOpacity>

      {/* GPS + Live Buttons */}
      <View
        style={{
          position: "absolute",
          bottom: 40,
          right: 20,
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* GPS center button */}
        <TouchableOpacity
          onPress={centerOnUser}
          style={{
            backgroundColor: "#fff",
            width: 50,
            height: 50,
            borderRadius: 25,
            justifyContent: "center",
            alignItems: "center",
            elevation: 5,
          }}
        >
          <Text style={{ fontSize: 22 }}>📍</Text>
        </TouchableOpacity>

        {/* Live tracking toggle */}
        <TouchableOpacity
          onPress={toggleLive}
          style={{
            backgroundColor: live ? "#007AFF" : "#222",
            width: 50,
            height: 50,
            borderRadius: 25,
            justifyContent: "center",
            alignItems: "center",
            elevation: 5,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 12 }}>{live ? "ON" : "OFF"}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
