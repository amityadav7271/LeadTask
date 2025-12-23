import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Platform,
  AppState,
  AppStateStatus,
  PermissionsAndroid,
  Linking,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import Geolocation from 'react-native-geolocation-service';
import Icon from 'react-native-vector-icons/Ionicons';

import { 
  LeadCard, 
  Typography, 
  Badge, 
  IconButton,
  StatusIndicator,
  Card,
  ProgressBar,
  FloatingActionButton
} from '../components/common';
import { 
  Screen, 
  Stack, 
  Section
} from '../components/layout';
import { useApp } from '../context/AppContext';
import { Lead } from '../types';
import { mockLeads, getNearestLead } from '../data/mockData';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '../constants/theme';

const ACTIVE_INTERVAL = 120000;
const IDLE_INTERVAL = 300000;
const DISTANCE_FILTER = 50;

export const LocationScreen: React.FC = () => {
  const { userLocation, setUserLocation } = useApp();

  const [nearestLead, setNearestLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isIdle, setIsIdle] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number>(0);

  const webViewRef = useRef<WebView>(null);
  const watchIdRef = useRef<number | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (!isTracking) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [isTracking, pulseAnim]);

  const openLocationSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(
        () => {
          Linking.openSettings();
        },
      );
    } else {
      Linking.openSettings();
    }
  };

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');
      if (status === 'granted') {
        return true;
      }
      Alert.alert(
        'Location Permission Required',
        'Enable location permission in Settings',
        [
          {
            text: 'Open Settings',
            onPress: () => {
              Linking.openSettings();
            },
          },
        ],
      );
      return false;
    }

    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (result === PermissionsAndroid.RESULTS.GRANTED) return true;

      if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          'Permission Blocked',
          'Enable location permission manually from Settings',
          [
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ],
        );
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleLocationError = useCallback(
    (error: { code: number; message: string }) => {
      setIsTracking(false);
      setIsLoading(false);
      switch (error.code) {
        case 1:
          setLocationError('Location permission denied');
          Alert.alert(
            'Permission Required',
            'Please enable location permission',
            [
              {
                text: 'Open Settings',
                onPress: () => {
                  Linking.openSettings();
                },
              },
            ],
          );
          break;
        case 2:
          setLocationError('GPS is turned off');
          Alert.alert('GPS Disabled', 'Please turn on GPS/Location services', [
            {
              text: 'Turn On',
              onPress: () => {
                openLocationSettings();
              },
            },
          ]);
          break;
        case 3:
          setLocationError('Location request timed out');
          break;
        default:
          setLocationError('Unable to fetch location');
      }
    },
    [],
  );

  const updateLocation = useCallback(
    (latitude: number, longitude: number, accuracy?: number) => {
      setUserLocation({ latitude, longitude, timestamp: Date.now() });
      const nearest = getNearestLead(latitude, longitude);
      setNearestLead(nearest);
      setLastUpdate(new Date());
      setLocationError(null);
      setIsLoading(false);
      if (accuracy) setAccuracy(accuracy);
    },
    [setUserLocation],
  );

  const stopLiveTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  const startLiveTracking = useCallback(async () => {
    setIsLoading(true);
    setLocationError(null);

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setIsTracking(false);
      setIsLoading(false);
      return;
    }

    stopLiveTracking();
    setIsTracking(true);

    Geolocation.getCurrentPosition(
      pos => updateLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
      err => handleLocationError(err),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );

    watchIdRef.current = Geolocation.watchPosition(
      pos => updateLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
      err => handleLocationError(err),
      {
        enableHighAccuracy: !isIdle,
        distanceFilter: DISTANCE_FILTER,
        interval: isIdle ? IDLE_INTERVAL : ACTIVE_INTERVAL,
        fastestInterval: 30000,
      },
    );
  }, [isIdle, updateLocation, stopLiveTracking, handleLocationError]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      const wasBackground = appStateRef.current.match(/inactive|background/);
      const isNowActive = state === 'active';

      if (wasBackground && isNowActive && !isTracking) {
        startLiveTracking();
      }

      setIsIdle(Boolean(state.match(/inactive|background/)));
      appStateRef.current = state;
    });
    return () => sub.remove();
  }, [isTracking, startLiveTracking]);

  useEffect(() => {
    startLiveTracking();
    return stopLiveTracking;
  }, []);

  const formatLastUpdate = () => {
    if (!lastUpdate) return 'Never';
    const diff = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
    if (diff < 10) return 'Just now';
    if (diff < 60) return `${diff}s ago`;
    return `${Math.floor(diff / 60)}m ago`;
  };

  const getStatusText = () => {
    if (isLoading) return 'Loading...';
    if (!isTracking) return 'Offline';
    return isIdle ? 'Idle' : 'Active';
  };

  const getAccuracyLevel = () => {
    if (accuracy < 10) return { level: 'Excellent', color: Colors.success };
    if (accuracy < 50) return { level: 'Good', color: Colors.secondary };
    if (accuracy < 100) return { level: 'Fair', color: Colors.warning };
    return { level: 'Poor', color: Colors.error };
  };

  const defaultLocation = { latitude: 19.076, longitude: 72.8777 };
  const currentLocation = userLocation ?? defaultLocation;

  const mapHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
html,body,#map{height:100%;margin:0;padding:0}
.user-marker{width:20px;height:20px;background:#6366F1;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3)}
.lead-marker{width:16px;height:16px;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:bold;color:white}
.nearest-marker{width:24px;height:24px;border:3px solid white}
</style>
</head>
<body>
<div id="map"></div>
<script>
var userLat = ${currentLocation.latitude};
var userLng = ${currentLocation.longitude};
var map = L.map('map', {zoomControl: false}).setView([userLat, userLng], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
L.control.zoom({position: 'bottomright'}).addTo(map);

var userIcon = L.divIcon({
  className: '',
  html: '<div class="user-marker"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});
L.marker([userLat, userLng], {icon: userIcon}).addTo(map).bindPopup('<b>Your Location</b>');

var leads = ${JSON.stringify(mockLeads)};
var nearestId = "${nearestLead?.id || ''}";

leads.forEach(function(lead) {
  var isNearest = lead.id === nearestId;
  var color = lead.matchScore >= 80 ? '#10B981' : (lead.matchScore >= 60 ? '#F59E0B' : '#EF4444');
  var size = isNearest ? 24 : 16;

  var icon = L.divIcon({
    className: '',
    html: '<div class="lead-marker ' + (isNearest ? 'nearest-marker' : '') + '" style="background:' + color + ';width:' + size + 'px;height:' + size + 'px"></div>',
    iconSize: [size, size],
    iconAnchor: [size/2, size/2]
  });

  L.marker([lead.latitude, lead.longitude], {icon: icon})
    .addTo(map)
    .bindPopup('<b>' + lead.name + '</b><br>' + lead.location + '<br><span style="color:' + color + '">' + lead.matchScore + '% Match</span>');
});

if (nearestId) {
  var nearest = leads.find(function(l) { return l.id === nearestId; });
  if (nearest) {
    var bounds = L.latLngBounds([[userLat, userLng], [nearest.latitude, nearest.longitude]]);
    map.fitBounds(bounds, {padding: [50, 50], maxZoom: 14});
  }
}
</script>
</body>
</html>`;

  return (
    <Screen backgroundColor={Colors.background}>
      {/* Enhanced Header */}
      <Section variant="card" spacing="none" style={styles.headerSection}>
        <Stack direction="horizontal" justify="space-between" align="center">
          <Stack>
            <Typography variant="title2" weight="bold">
              Live Location
            </Typography>
            <Typography variant="body" color="secondary">
              Track and find nearby leads
            </Typography>
          </Stack>
          
          <Stack direction="horizontal" spacing="sm" align="center">
            <StatusIndicator 
              status={isTracking ? 'online' : 'offline'} 
              showLabel 
              animated 
            />
            <IconButton
              variant="ghost"
              size="md"
              onPress={startLiveTracking}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Icon name="refresh-outline" size={22} color={Colors.primary} />
              )}
            </IconButton>
          </Stack>
        </Stack>
      </Section>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Enhanced Map Section */}
        <Section variant="card" spacing="lg" style={styles.mapSection}>
          <View style={styles.mapContainer}>
            <WebView
              ref={webViewRef}
              source={{ html: mapHtml }}
              style={styles.map}
              javaScriptEnabled={true}
              domStorageEnabled={true}
            />
            
            {/* Map Overlay Controls */}
            <View style={styles.mapOverlay}>
              <View style={styles.legendContainer}>
                <Stack direction="horizontal" spacing="md">
                  <Stack direction="horizontal" spacing="xs" align="center">
                    <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
                    <Typography variant="caption" weight="medium">You</Typography>
                  </Stack>
                  <Stack direction="horizontal" spacing="xs" align="center">
                    <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
                    <Typography variant="caption" weight="medium">High</Typography>
                  </Stack>
                  <Stack direction="horizontal" spacing="xs" align="center">
                    <View style={[styles.legendDot, { backgroundColor: Colors.warning }]} />
                    <Typography variant="caption" weight="medium">Medium</Typography>
                  </Stack>
                </Stack>
              </View>
            </View>
          </View>
        </Section>

        <ScrollView
          style={styles.infoScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Enhanced Status Dashboard */}
          <Section title="Location Status" variant="card" spacing="lg">
            <Stack spacing="lg">
              {/* Primary Status Row */}
              <Stack direction="horizontal" justify="space-between" align="center">
                <Stack direction="horizontal" spacing="md" align="center">
                  <Animated.View
                    style={[
                      styles.statusIndicator,
                      { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: isTracking ? Colors.success : Colors.error,
                        },
                      ]}
                    />
                  </Animated.View>
                  <Stack>
                    <Typography variant="headline" weight="bold">
                      {getStatusText()}
                    </Typography>
                    <Typography variant="body" color="secondary">
                      GPS Tracking
                    </Typography>
                  </Stack>
                </Stack>
                
                <Badge 
                  variant={isTracking ? 'success' : 'error'} 
                  size="lg" 
                  rounded
                  icon={<Icon name={isTracking ? 'checkmark' : 'close'} size={16} color={Colors.white} />}
                >
                  {isTracking ? 'Active' : 'Inactive'}
                </Badge>
              </Stack>

              {/* Metrics Grid */}
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.infoLight }]}>
                    <Icon name="time-outline" size={18} color={Colors.info} />
                  </View>
                  <Stack>
                    <Typography variant="caption" color="tertiary">LAST UPDATE</Typography>
                    <Typography variant="subhead" weight="semibold">
                      {formatLastUpdate()}
                    </Typography>
                  </Stack>
                </View>

                <View style={styles.metricItem}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.secondaryLight }]}>
                    <Icon name="people-outline" size={18} color={Colors.secondary} />
                  </View>
                  <Stack>
                    <Typography variant="caption" color="tertiary">TOTAL LEADS</Typography>
                    <Typography variant="subhead" weight="semibold">
                      {mockLeads.length}
                    </Typography>
                  </Stack>
                </View>

                {accuracy > 0 && (
                  <View style={styles.metricItem}>
                    <View style={[styles.metricIcon, { backgroundColor: `${getAccuracyLevel().color}20` }]}>
                      <Icon name="locate-outline" size={18} color={getAccuracyLevel().color} />
                    </View>
                    <Stack>
                      <Typography variant="caption" color="tertiary">ACCURACY</Typography>
                      <Typography variant="subhead" weight="semibold">
                        {getAccuracyLevel().level}
                      </Typography>
                    </Stack>
                  </View>
                )}
              </View>

              {/* Accuracy Progress */}
              {accuracy > 0 && (
                <Stack spacing="sm">
                  <Stack direction="horizontal" justify="space-between">
                    <Typography variant="body" weight="medium">Location Accuracy</Typography>
                    <Typography variant="footnote" color="secondary">±{accuracy.toFixed(0)}m</Typography>
                  </Stack>
                  <ProgressBar 
                    progress={Math.max(0, 100 - (accuracy / 2))} 
                    color={getAccuracyLevel().color}
                    height={6}
                    animated
                  />
                </Stack>
              )}

              {/* Error Banner */}
              {locationError && (
                <Card variant="outlined" padding="md" style={styles.errorBanner}>
                  <Stack direction="horizontal" spacing="md" align="center">
                    <Icon name="warning-outline" size={20} color={Colors.error} />
                    <Stack style={{ flex: 1 }}>
                      <Typography variant="body" weight="semibold" color="error">
                        Location Error
                      </Typography>
                      <Typography variant="footnote" color="secondary">
                        {locationError}
                      </Typography>
                    </Stack>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      onPress={startLiveTracking}
                    >
                      <Icon name="refresh" size={16} color={Colors.error} />
                    </IconButton>
                  </Stack>
                </Card>
              )}
            </Stack>
          </Section>

          {/* Nearest Lead Section */}
          {nearestLead && (
            <Section title="Nearest Lead Assignment" variant="card" spacing="lg">
              <Stack spacing="md">
                <Stack direction="horizontal" spacing="sm" align="center">
                  <Icon name="navigate" size={20} color={Colors.success} />
                  <Typography variant="body" color="success" weight="semibold">
                    Closest match found
                  </Typography>
                  <Badge variant="success" size="sm" rounded>
                    {nearestLead.distance?.toFixed(1)} km
                  </Badge>
                </Stack>
                <LeadCard lead={nearestLead} showDistance isBestMatch />
              </Stack>
            </Section>
          )}
        </ScrollView>
      </Animated.View>

      {/* Floating Action Button */}
      <FloatingActionButton
        onPress={startLiveTracking}
        variant={isTracking ? 'secondary' : 'primary'}
        size="lg"
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={Colors.white} />
        ) : (
          <Icon name={isTracking ? 'pause' : 'play'} size={24} color={Colors.white} />
        )}
      </FloatingActionButton>
    </Screen>
  );
};

const styles = StyleSheet.create({
  headerSection: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  
  content: {
    flex: 1,
  },
  
  mapSection: {
    // Map section styles
  },
  
  mapContainer: {
    height: 300,
    position: 'relative',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  
  map: {
    flex: 1,
    backgroundColor: Colors.gray100,
  },
  
  mapOverlay: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
  },
  
  legendContainer: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    ...Shadow.sm,
  },
  
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  
  infoScroll: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: 100,
  },
  
  statusIndicator: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    minWidth: '45%',
  },
  
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  errorBanner: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
});
