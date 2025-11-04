import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Animated, Easing, Modal, Text, TouchableOpacity, View, StyleSheet, Dimensions } from "react-native";
import MapView, { Circle, MapPressEvent, Marker, Region } from "react-native-maps";

const { width, height } = Dimensions.get('window');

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
  const [radius, setRadius] = useState(100);
  const [distance, setDistance] = useState<number | null>(null);
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Enhanced pulsing animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { 
          toValue: 1.8, 
          duration: 1500, 
          useNativeDriver: true, 
          easing: Easing.bezier(0.4, 0, 0.2, 1)
        }),
        Animated.timing(pulseAnim, { 
          toValue: 1, 
          duration: 1500, 
          useNativeDriver: true, 
          easing: Easing.bezier(0.4, 0, 0.2, 1)
        }),
      ])
    ).start();
  }, []);

  // Slide animation for controls
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic)
    }).start();
  }, [visible]);

  // Ask for permission & fetch current location
  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      if (!visible) return;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is needed to show your current location on the map.",
          [{ text: "OK" }]
        );
        return;
      }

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

  // Calculate distance between two coordinates
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Live tracking toggle
  const toggleLive = async () => {
    if (live) {
      watchRef.current?.remove();
      watchRef.current = null;
      setLive(false);
    } else {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      setLive(true);
      watchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 2000, distanceInterval: 2 },
        (pos: Location.LocationObject) => {
          const coord = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          setUserCoord(coord);
          if (location) {
            const newDistance = calculateDistance(
              coord.latitude,
              coord.longitude,
              location.latitude,
              location.longitude
            );
            setDistance(newDistance);
          }
          mapRef.current?.animateToRegion(
            { latitude: coord.latitude, longitude: coord.longitude, latitudeDelta: 0.015, longitudeDelta: 0.015 },
            250
          );
        }
      );
    }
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
    setDistance(null);
  };

  const handleDone = () => {
    onClose();
  };

  const increaseRadius = () => setRadius(prev => Math.min(1000, prev + 50));
  const decreaseRadius = () => setRadius(prev => Math.max(50, prev - 50));

  const slideUp = {
    transform: [{
      translateY: slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [300, 0]
      })
    }]
  };

  const slideDown = {
    transform: [{
      translateY: slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-100, 0]
      })
    }]
  };

  return (
    <Modal 
      visible={visible} 
      animationType="slide"
      onRequestClose={onClose}
      transparent={false}
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.map}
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
          showsCompass={true}
          showsPointsOfInterest={false}
          showsBuildings={true}
        >
          {/* Selected Alarm Marker with Radius */}
          {location && (
            <>
              <Marker coordinate={location} pinColor="#FF3B30" />
              <Circle
                center={location}
                radius={radius}
                strokeWidth={2}
                strokeColor="rgba(255, 59, 48, 0.6)"
                fillColor="rgba(255, 59, 48, 0.2)"
              />
            </>
          )}

          {/* Enhanced animated GPS dot */}
          {userCoord && (
            <Marker coordinate={userCoord}>
              <Animated.View style={[styles.userLocationDot, { transform: [{ scale: pulseAnim }] }]}>
                <View style={styles.userLocationInner} />
              </Animated.View>
            </Marker>
          )}
        </MapView>

        {/* Header Section */}
        <Animated.View style={[styles.header, slideDown]}>
          <TouchableOpacity style={styles.closeButton} onPress={handleDone}>
            <Text style={styles.closeButtonText}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <Text style={styles.title}>Set Location</Text>
            <Text style={styles.subtitle}>Tap on map to select alarm location</Text>
          </View>

          {location && (
            <View style={styles.coordinates}>
              <Text style={styles.coordinatesText}>
                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Control Panel */}
        <Animated.View style={[styles.controlPanel, slideUp]}>
          {/* Radius Control */}
          <View style={styles.radiusSection}>
            <View style={styles.radiusHeader}>
              <Text style={styles.sectionTitle}>Alarm Radius</Text>
              <Text style={styles.radiusValue}>{radius}m</Text>
            </View>
            
            <View style={styles.radiusControls}>
              <TouchableOpacity style={styles.radiusButton} onPress={decreaseRadius}>
                <Text style={styles.radiusButtonText}>−</Text>
              </TouchableOpacity>
              
              <View style={styles.radiusSlider}>
                <View 
                  style={[
                    styles.radiusFill, 
                    { width: `${(radius / 1000) * 100}%` }
                  ]} 
                />
              </View>
              
              <TouchableOpacity style={styles.radiusButton} onPress={increaseRadius}>
                <Text style={styles.radiusButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Distance Indicator */}
            {distance !== null && (
              <View style={[
                styles.distanceIndicator,
                { backgroundColor: distance <= radius ? '#4CAF50' : '#FF3B30' }
              ]}>
                <Text style={styles.distanceText}>
                  {distance <= radius ? '📍 Inside' : '📍 Outside'} • {Math.round(distance)}m
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.liveButton]}
              onPress={toggleLive}
            >
              <View style={[styles.liveIndicator, { backgroundColor: live ? '#FF3B30' : '#666' }]} />
              <Text style={styles.actionButtonText}>
                {live ? 'Live Tracking ON' : 'Live Tracking'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, styles.centerButton]}
              onPress={centerOnUser}
            >
              <Text style={styles.actionButtonText}>📍 Center Map</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  map: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  closeButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '300',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '400',
  },
  coordinates: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  coordinatesText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '500',
  },
  controlPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  radiusSection: {
    marginBottom: 20,
  },
  radiusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  radiusValue: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '700',
  },
  radiusControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  radiusButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  radiusButtonText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
  },
  radiusSlider: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  radiusFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  distanceIndicator: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  distanceText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  liveButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  centerButton: {
    backgroundColor: '#007AFF',
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  userLocationDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,122,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  userLocationInner: {
    width: 12,
    height: 12,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
  },
});