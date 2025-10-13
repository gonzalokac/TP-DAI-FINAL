// Configuración de entorno
export const ENV = {
  // Google Maps API Key
  GOOGLE_MAPS_API_KEY: 'AIzaSyByB84CazRGsic_hFM4aVRXUdvTQreBvr8',
  
  // Configuración de ubicación
  LOCATION_CONFIG: {
    accuracy: 'high',
    timeout: 15000,
    maximumAge: 10000,
    distanceFilter: 10
  },
  
  // Configuración del mapa
  MAP_DEFAULTS: {
    region: {
      latitude: -34.6037,  // Buenos Aires
      longitude: -58.3816,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    },
    zoom: {
      close: 0.01,
      medium: 0.05,
      far: 0.1
    }
  }
};

export default ENV;
