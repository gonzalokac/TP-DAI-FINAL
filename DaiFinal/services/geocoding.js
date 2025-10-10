// Servicio de Geocoding para convertir direcciones a coordenadas
const GOOGLE_MAPS_API_KEY = 'AIzaSyByB84CazRGsic_hFM4aVRXUdvTQreBvr8';

/**
 * Convierte una dirección en coordenadas (lat, lng)
 * @param {string} direccion - Dirección completa (ej: "Libertad 769, CABA")
 * @returns {Promise<{latitude: number, longitude: number} | null>}
 */
export const getCoordinatesFromAddress = async (direccion) => {
  try {
    const encodedAddress = encodeURIComponent(direccion);
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng,
      };
    } else {
      console.warn(`Geocoding failed for address: ${direccion}. Status: ${data.status}`);
      return null;
    }
  } catch (error) {
    console.error('Error in geocoding:', error);
    return null;
  }
};

/**
 * Procesa múltiples direcciones y devuelve sus coordenadas
 * @param {Array} templos - Array de templos con propiedad 'direccion'
 * @returns {Promise<Array>} Array de templos con coordenadas agregadas
 */
export const geocodeTemplos = async (templos) => {
  const templosConCoordenadas = await Promise.all(
    templos.map(async (templo) => {
      // Si ya tiene coordenadas válidas, no hacer nada
      if (templo.latitud && templo.longitud) {
        return templo;
      }
      
      // Si tiene dirección, obtener coordenadas
      if (templo.direccion) {
        const coords = await getCoordinatesFromAddress(templo.direccion);
        if (coords) {
          return {
            ...templo,
            latitud: coords.latitude,
            longitud: coords.longitude,
          };
        }
      }
      
      return templo;
    })
  );
  
  return templosConCoordenadas;
};

/**
 * Actualiza las coordenadas de un templo en Supabase si no las tiene
 * @param {Object} supabase - Cliente de Supabase
 * @param {Object} templo - Templo a actualizar
 */
export const updateTemploCoordinates = async (supabase, templo) => {
  if (!templo.direccion || (templo.latitud && templo.longitud)) {
    return null;
  }
  
  const coords = await getCoordinatesFromAddress(templo.direccion);
  
  if (coords) {
    try {
      const { data, error } = await supabase
        .from('templos')
        .update({
          latitud: coords.latitude,
          longitud: coords.longitude,
        })
        .eq('id', templo.id)
        .select();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating coordinates in database:', error);
      return null;
    }
  }
  
  return null;
};

