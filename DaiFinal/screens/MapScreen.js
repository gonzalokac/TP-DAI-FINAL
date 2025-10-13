import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
  ScrollView,
  TextInput,
  Modal,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE, Circle} from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import { Video } from 'expo-av';
import YoutubePlayer from 'react-native-youtube-iframe';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getTemplos, getComentariosByTemplo, addComentario, updateTemploCoordinates, getProximoEvento } from '../services/database';
import { geocodeTemplos, getCoordinatesFromAddress } from '../services/geocoding';
import { getYoutubeVideoId, isYoutubeUrl } from '../utils/youtubeHelper';
import ENV from '../config/environment';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const MapScreen = ({navigation}) => {
  const [region, setRegion] = useState(ENV.MAP_DEFAULTS.region);

  const [templos, setTemplos] = useState([]);
  const [selectedTemplo, setSelectedTemplo] = useState(null);
  const [showTemploModal, setShowTemploModal] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [loading, setLoading] = useState(true);
  const [comentarios, setComentarios] = useState([]);
  const [proximoEvento, setProximoEvento] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    console.log('🗺️ Google Maps API Key:', ENV.GOOGLE_MAPS_API_KEY ? 'Configurada' : 'No configurada');
    console.log('📍 Región por defecto:', ENV.MAP_DEFAULTS.region);
    requestLocationPermission();
    loadTemplos();
  }, []);

  const loadTemplos = async () => {
    try {
      setLoading(true);
      const data = await getTemplos();
      
      // Intentar obtener coordenadas automáticamente para templos sin ubicación
      const templosConCoordenadas = await geocodeTemplos(data);
      
      // Opcional: Guardar las coordenadas obtenidas en la base de datos
      // para no tener que hacer geocoding cada vez
      for (const templo of templosConCoordenadas) {
        const original = data.find(t => t.id === templo.id);
        // Si obtuvimos coordenadas nuevas, guardarlas en la DB
        if (original && !original.latitud && templo.latitud && templo.longitud) {
          await updateTemploCoordinates(templo.id, templo.latitud, templo.longitud);
          console.log(`📍 Guardadas coordenadas para: ${templo.nombre}`);
        }
      }
      
      setTemplos(templosConCoordenadas);
      
      // Mostrar cuántos templos tienen ubicación
      const conUbicacion = templosConCoordenadas.filter(t => t.latitud && t.longitud).length;
      console.log(`✅ ${conUbicacion} de ${data.length} templos tienen coordenadas`);
    } catch (error) {
      console.error('Error cargando templos:', error);
      Alert.alert('Error', 'No se pudieron cargar los templos');
    } finally {
      setLoading(false);
    }
  };

  const loadComentarios = async (temploId) => {
    try {
      const data = await getComentariosByTemplo(temploId);
      setComentarios(data);
    } catch (error) {
      console.error('Error cargando comentarios:', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      // Solicitar permisos usando Expo Location
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permisos de Ubicación',
          'La aplicación necesita permisos de ubicación para mostrar tu posición en el mapa.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Configurar', onPress: () => Location.requestForegroundPermissionsAsync() }
          ]
        );
        return;
      }

      // Si los permisos están otorgados, obtener la ubicación
      await getCurrentLocation();
    } catch (error) {
      console.error('Error solicitando permisos:', error);
      Alert.alert('Error', 'No se pudieron solicitar los permisos de ubicación');
    }
  };

  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);
      
      // Usar Expo Location para obtener la ubicación actual
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: ENV.LOCATION_CONFIG.timeout,
        distanceInterval: ENV.LOCATION_CONFIG.distanceFilter,
      });

      const userCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setUserLocation(userCoords);
      setRegion({
        ...userCoords,
        latitudeDelta: ENV.MAP_DEFAULTS.region.latitudeDelta,
        longitudeDelta: ENV.MAP_DEFAULTS.region.longitudeDelta,
      });
      
      setGettingLocation(false);
      console.log('📍 Ubicación del usuario obtenida:', userCoords);
      
      // Mostrar alerta de confirmación
      Alert.alert(
        'Ubicación Detectada',
        `Tu ubicación actual: ${userCoords.latitude.toFixed(6)}, ${userCoords.longitude.toFixed(6)}`,
        [{ text: 'OK' }]
      );
      
    } catch (error) {
      setGettingLocation(false);
      console.error('❌ Error obteniendo ubicación:', error);
      
      // Fallback: usar Geolocation si Expo Location falla
      try {
        Geolocation.getCurrentPosition(
          position => {
            const userCoords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            
            setUserLocation(userCoords);
            setRegion({
              ...userCoords,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            });
            
            console.log('📍 Ubicación obtenida con fallback:', userCoords);
          },
          fallbackError => {
            console.error('❌ Error en fallback:', fallbackError);
            Alert.alert(
              'Error de Ubicación', 
              'No se pudo obtener tu ubicación. Verifica que tengas activado el GPS y los permisos de ubicación.'
            );
          },
          {
            enableHighAccuracy: true, 
            timeout: 15000, 
            maximumAge: 10000,
            distanceFilter: 10
          }
        );
      } catch (fallbackError) {
        Alert.alert(
          'Error de Ubicación', 
          'No se pudo obtener tu ubicación. Verifica que tengas activado el GPS y los permisos de ubicación.'
        );
      }
    }
  };

  const copyLocationToClipboard = async (templo) => {
    const locationText = `${templo.title}\n${templo.direccion}\nTeléfono: ${templo.telefono}\n${templo.description}`;
    await Clipboard.setStringAsync(locationText);
    Alert.alert('Copiado', 'Información del templo copiada al portapapeles');
  };

  const onMarkerPress = async (templo) => {
    setSelectedTemplo(templo);
    setShowTemploModal(true);
    await Promise.all([
      loadComentarios(templo.id),
      loadProximoEvento(templo.id)
    ]);
  };

  const loadProximoEvento = async (temploId) => {
    try {
      const evento = await getProximoEvento(temploId);
      setProximoEvento(evento);
    } catch (error) {
      console.error('Error cargando próximo evento:', error);
      setProximoEvento(null);
    }
  };

  const onMapPress = () => {
    setSelectedTemplo(null);
    setShowTemploModal(false);
  };

  const agregarComentario = async () => {
    if (!nuevoComentario.trim() || !nombreUsuario.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    const nuevoComentarioObj = {
      templo_id: selectedTemplo.id,
      usuario: nombreUsuario,
      texto: nuevoComentario,
      fecha: new Date().toISOString().split('T')[0],
    };

    const result = await addComentario(nuevoComentarioObj);
    
    if (result) {
      await loadComentarios(selectedTemplo.id);
      setNuevoComentario('');
      setNombreUsuario('');
      Alert.alert('Éxito', 'Comentario agregado correctamente');
    } else {
      Alert.alert('Error', 'No se pudo agregar el comentario');
    }
  };

  const irAlCalendario = () => {
    if (proximoEvento && proximoEvento.fecha) {
      setShowTemploModal(false);
      navigation.navigate('Calendario', { 
        selectedDate: proximoEvento.fecha,
        eventoId: proximoEvento.id,
        temploId: selectedTemplo.id
      });
    } else {
      setShowTemploModal(false);
      navigation.navigate('Calendario');
    }
  };

  const centrarEnMiUbicacion = async () => {
    try {
      setGettingLocation(true);
      
      // Obtener ubicación actualizada
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
      });

      const userCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setUserLocation(userCoords);
      setRegion({
        ...userCoords,
        latitudeDelta: ENV.MAP_DEFAULTS.zoom.close,
        longitudeDelta: ENV.MAP_DEFAULTS.zoom.close,
      });
      
      setGettingLocation(false);
      
      // Mostrar confirmación
      Alert.alert(
        'Centrado en tu ubicación',
        `Latitud: ${userCoords.latitude.toFixed(6)}\nLongitud: ${userCoords.longitude.toFixed(6)}`,
        [{ text: 'OK' }]
      );
      
    } catch (error) {
      setGettingLocation(false);
      console.error('Error centrando en ubicación:', error);
      Alert.alert('Error', 'No se pudo obtener tu ubicación actual');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Cargando templos...</Text>
      </View>
    );
  }

  const templosConCoordenadas = templos.filter(templo => {
    const lat = templo.latitud || templo.latitude;
    const lng = templo.longitud || templo.longitude;
    return lat != null && lng != null && !isNaN(lat) && !isNaN(lng);
  });

  return (
    <View style={styles.container}>
      {/* Indicador de estado de ubicación */}
      {userLocation && (
        <View style={styles.locationStatus}>
          <Text style={styles.locationStatusText}>
            📍 Ubicación detectada
          </Text>
        </View>
      )}
      
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        onPress={onMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
        userLocationPriority="high"
        userLocationUpdateInterval={5000}
        followsUserLocation={false}
        showsCompass={true}
        showsScale={true}>
        {/* Marcador de la ubicación del usuario */}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Tu ubicación"
            description="Estás aquí"
            pinColor="#1976d2"
          >
            <View style={styles.userLocationMarker}>
              <View style={styles.userLocationDot} />
            </View>
          </Marker>
        )}

        {/* Círculo de precisión alrededor de la ubicación del usuario */}
        {userLocation && (
          <Circle
            center={userLocation}
            radius={100}
            strokeColor="#1976d2"
            strokeWidth={2}
            fillColor="rgba(25, 118, 210, 0.1)"
          />
        )}

        {/* Marcadores de templos */}
        {templosConCoordenadas.map(templo => (
          <Marker
            key={templo.id}
            coordinate={{
              latitude: parseFloat(templo.latitud || templo.latitude),
              longitude: parseFloat(templo.longitud || templo.longitude),
            }}
            title={templo.nombre || templo.title}
            description={templo.descripcion || templo.description}
            onPress={() => onMarkerPress(templo)}
            pinColor="#FF6B35"
          />
        ))}
      </MapView>

      {/* Botón flotante para centrar en mi ubicación */}
      <TouchableOpacity
        style={styles.myLocationButton}
        onPress={centrarEnMiUbicacion}
        disabled={gettingLocation}>
        {gettingLocation ? (
          <ActivityIndicator size="small" color="#1976d2" />
        ) : (
          <Text style={styles.myLocationButtonText}>📍</Text>
        )}
      </TouchableOpacity>

      {/* Botón para mostrar información de ubicación */}
      {userLocation && (
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => {
            Alert.alert(
              'Información de Ubicación',
              `Latitud: ${userLocation.latitude.toFixed(6)}\nLongitud: ${userLocation.longitude.toFixed(6)}\n\nTu ubicación está marcada con un punto azul en el mapa.`,
              [{ text: 'OK' }]
            );
          }}>
          <Text style={styles.infoButtonText}>ℹ️</Text>
        </TouchableOpacity>
      )}

      {templosConCoordenadas.length === 0 && templos.length > 0 && (
        <View style={styles.noCoordinatesWarning}>
          <Text style={styles.warningText}>
            Los templos no tienen coordenadas válidas
          </Text>
          <Text style={styles.warningSubtext}>
            Agrega latitud y longitud en la base de datos
          </Text>
        </View>
      )}

      <Modal
        visible={showTemploModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTemploModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedTemplo?.nombre || selectedTemplo?.title}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowTemploModal(false)}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.templeInfo}>
                <Text style={styles.templeDescription}>
                  {selectedTemplo?.descripcion || selectedTemplo?.description}
                </Text>
                <Text style={styles.templeAddress}>
                  {selectedTemplo?.direccion}
                </Text>
                <Text style={styles.templePhone}>
                  {selectedTemplo?.telefono}
                </Text>
              </View>

              {selectedTemplo?.video_url && (
                <View style={styles.videoSection}>
                  <Text style={styles.sectionTitle}>Video del Templo</Text>
                  <View style={styles.videoPlayerContainer}>
                    {isYoutubeUrl(selectedTemplo.video_url) ? (
                      <YoutubePlayer
                        height={220}
                        videoId={getYoutubeVideoId(selectedTemplo.video_url)}
                        play={false}
                        webViewStyle={styles.youtubeWebView}
                        onError={(error) => {
                          console.log('Error de YouTube:', error);
                          Alert.alert('Error', 'No se pudo cargar el video de YouTube');
                        }}
                      />
                    ) : (
                      <Video
                        ref={videoRef}
                        source={{ uri: selectedTemplo.video_url }}
                        style={styles.videoPlayerInline}
                        useNativeControls
                        resizeMode="contain"
                        shouldPlay={false}
                        onPlaybackStatusUpdate={(status) => {
                          if (status.error) {
                            console.log('Error de video:', status.error);
                            Alert.alert('Error', 'No se pudo cargar el video.');
                          }
                        }}
                      />
                    )}
                  </View>
                </View>
              )}

              {proximoEvento && (
                <View style={styles.eventSection}>
                  <Text style={styles.sectionTitle}>Próximo Evento</Text>
                  <View style={styles.eventCard}>
                    <Text style={styles.eventTitle}>
                      {proximoEvento.titulo}
                    </Text>
                    <Text style={styles.eventDate}>
                      {proximoEvento.fecha} {proximoEvento.hora ? `a las ${proximoEvento.hora}` : ''}
                    </Text>
                    {proximoEvento.descripcion && (
                      <Text style={styles.eventDescription}>
                        {proximoEvento.descripcion}
                      </Text>
                    )}
                    <TouchableOpacity
                      style={styles.calendarButton}
                      onPress={irAlCalendario}>
                      <Text style={styles.calendarButtonText}>
                        Ver en Calendario
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <View style={styles.commentsSection}>
                <Text style={styles.sectionTitle}>
                  Comentarios ({comentarios.length})
                </Text>
                {comentarios.map(comentario => (
                  <View key={comentario.id} style={styles.commentCard}>
                    <Text style={styles.commentUser}>{comentario.usuario}</Text>
                    <Text style={styles.commentText}>{comentario.texto}</Text>
                    <Text style={styles.commentDate}>{comentario.fecha}</Text>
                  </View>
                ))}

                <View style={styles.addCommentSection}>
                  <Text style={styles.addCommentTitle}>Agregar Comentario</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Tu nombre"
                    value={nombreUsuario}
                    onChangeText={setNombreUsuario}
                  />
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Escribe tu comentario..."
                    value={nuevoComentario}
                    onChangeText={setNuevoComentario}
                    multiline
                    numberOfLines={3}
                  />
                  <TouchableOpacity
                    style={styles.addCommentButton}
                    onPress={agregarComentario}>
                    <Text style={styles.addCommentButtonText}>
                      Agregar Comentario
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={() => copyLocationToClipboard(selectedTemplo)}>
                <Text style={styles.copyButtonText}>Copiar Info</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#1976d2',
  },
  map: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: screenHeight * 0.85,
    minHeight: screenHeight * 0.6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f8f9fa',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    flex: 1,
  },
  closeButton: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
    fontWeight: 'bold',
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  templeInfo: {
    marginBottom: 24,
    backgroundColor: '#f7fafc',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  templeDescription: {
    fontSize: 17,
    color: '#4a5568',
    marginBottom: 16,
    lineHeight: 26,
    fontWeight: '500',
  },
  templeAddress: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 10,
    lineHeight: 24,
    fontWeight: '500',
  },
  templePhone: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 8,
    lineHeight: 24,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1976d2',
    marginBottom: 20,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  videoSection: {
    marginBottom: 24,
  },
  videoPlayerContainer: {
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
    height: 220,
  },
  youtubeWebView: {
    borderRadius: 12,
  },
  videoPlayerInline: {
    width: '100%',
    height: 220,
  },
  eventSection: {
    marginBottom: 24,
  },
  eventCard: {
    backgroundColor: '#f7fafc',
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 6,
    borderLeftColor: '#1976d2',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  eventDate: {
    fontSize: 16,
    color: '#1976d2',
    marginBottom: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  eventDescription: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 20,
    lineHeight: 26,
    fontWeight: '500',
  },
  calendarButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
    shadowColor: '#1976d2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  calendarButtonText: {
    color: 'white',
    fontWeight: '700',
    marginLeft: 8,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  commentsSection: {
    marginBottom: 24,
  },
  commentCard: {
    backgroundColor: '#f7fafc',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  commentUser: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1976d2',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  commentText: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 12,
    lineHeight: 24,
    fontWeight: '500',
  },
  commentDate: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '500',
  },
  addCommentSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: '#e2e8f0',
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    padding: 20,
  },
  addCommentTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  input: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: 'white',
    fontWeight: '500',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  addCommentButton: {
    backgroundColor: '#1976d2',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1976d2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addCommentButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: 'white',
  },
  copyButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    shadowColor: '#1976d2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  copyButtonText: {
    color: 'white',
    fontWeight: '700',
    marginLeft: 8,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  videoModal: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  videoTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  video: {
    flex: 1,
    width: screenWidth,
  },
  noCoordinatesWarning: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  warningText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 4,
  },
  warningSubtext: {
    fontSize: 14,
    color: '#856404',
  },
  myLocationButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: 'white',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#1976d2',
  },
  myLocationButtonText: {
    fontSize: 20,
  },
  locationStatus: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(25, 118, 210, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    zIndex: 1000,
  },
  locationStatusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  userLocationMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1976d2',
    borderWidth: 3,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userLocationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  infoButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    backgroundColor: 'white',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  infoButtonText: {
    fontSize: 20,
  },
});

export default MapScreen;
