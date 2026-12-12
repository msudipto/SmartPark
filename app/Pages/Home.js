import React, { useEffect, useState } from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';
import SearchBar from '../Components/SearchBar';

const armory = {
  latitude: 42.02962944614904,
  longitude: -93.65165725516594,
};
const initialRegion = { ...armory, latitudeDelta: 0.05, longitudeDelta: 0.05 };
const mapAvailable = Platform.OS !== 'android'
  || Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  || Constants.expoConfig?.extra?.androidMapsEnabled === true;

export default function Home() {
  const router = useRouter();
  const [canShowUserLocation, setCanShowUserLocation] = useState(false);

  useEffect(() => {
    if (!mapAvailable) return;
    let mounted = true;
    Location.requestForegroundPermissionsAsync()
      .then(({ granted }) => { if (mounted) setCanShowUserLocation(granted); })
      .catch(() => { /* The Ames map also works without the user's location. */ });
    return () => { mounted = false; };
  }, []);

  const lotDetails = (
    <>
      <Text style={styles.lotName}>The Armory</Text>
      <Text>Available Spots: 5</Text>
      <TouchableOpacity style={styles.reserveButton} onPress={() => router.navigate('/reserve')}>
        <Text style={styles.reserveButtonText}>Reserve</Text>
      </TouchableOpacity>
    </>
  );

  if (!mapAvailable) {
    return (
      <View style={styles.fallback}>
        <Text>Map unavailable in this build.</Text>
        {lotDetails}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={initialRegion}
        showsUserLocation={canShowUserLocation} showsMyLocationButton={false} zoomControlEnabled>
        <Marker coordinate={armory}>
          <Callout><View style={styles.callout}>{lotDetails}</View></Callout>
        </Marker>
      </MapView>
      <View style={styles.searchbarView}>
        <View style={styles.searchbar}><SearchBar /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },

  fallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  map: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    zIndex: 0,
  },

  searchbar: {
    alignContent: 'center',
    position: 'absolute',
    width: '95%',
    zIndex: 1,
  },

  searchbarView: {
    alignItems: 'center',
    top: '2.5%',
  },

  callout: {
    width: 150,
    padding: 10,
    alignItems: 'center',
  },

  lotName: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },

  reserveButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 5,
    alignItems: 'center',
  },

  reserveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
