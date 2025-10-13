// Configuración de Google Maps
export const GOOGLE_MAPS_API_KEY = 'AIzaSyByB84CazRGsic_hFM4aVRXUdvTQreBvr8';

// Configuración del mapa
export const MAP_CONFIG = {
  defaultRegion: {
    latitude: -34.6037,  // Buenos Aires
    longitude: -58.3816,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  userLocationAccuracy: {
    high: 0.01,
    medium: 0.05,
    low: 0.1
  }
};

export default {
  GOOGLE_MAPS_API_KEY,
  MAP_CONFIG
};
