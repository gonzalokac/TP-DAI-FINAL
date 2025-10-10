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
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import * as Clipboard from 'expo-clipboard';
import { Video } from 'expo-av';
import YoutubePlayer from 'react-native-youtube-iframe';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getTemplos, getComentariosByTemplo, addComentario, updateTemploCoordinates, getProximoEvento } from '../services/database';
import { geocodeTemplos, getCoordinatesFromAddress } from '../services/geocoding';
import { getYoutubeVideoId, isYoutubeUrl } from '../utils/youtubeHelper';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const MapScreen = ({navigation}) => {
  const [region, setRegion] = useState({
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [templos, setTemplos] = useState([]);
  const [selectedTemplo, setSelectedTemplo] = useState(null);
  const [showTemploModal, setShowTemploModal] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [loading, setLoading] = useState(true);
  const [comentarios, setComentarios] = useState([]);
  const [proximoEvento, setProximoEvento] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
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
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Permiso de Ubicación',
            message: 'La app necesita acceso a tu ubicación para mostrar templos cercanos',
            buttonNeutral: 'Preguntar después',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          },
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getCurrentLocation();
        }
      } catch (err) {
        console.warn(err);
      }
    } else {
      getCurrentLocation();
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        setRegion({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      },
      error => {
        console.log(error.code, error.message);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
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
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        onPress={onMapPress}
        showsUserLocation={true}
        showsMyLocationButton={true}>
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
          />
        ))}
      </MapView>

      {templosConCoordenadas.length === 0 && templos.length > 0 && (
        <View style={styles.noCoordinatesWarning}>
          <Text style={styles.warningText}>
            ⚠️ Los templos no tienen coordenadas válidas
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
              <TouchableOpacity onPress={() => setShowTemploModal(false)}>
                <Icon name="close" size={24} color="#1976d2" />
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
                <Icon name="content-copy" size={20} color="white" />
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
  modalBody: {
    flex: 1,
    padding: 20,
  },
  templeInfo: {
    marginBottom: 24,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  templeDescription: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
    lineHeight: 24,
  },
  templeAddress: {
    fontSize: 15,
    color: '#666',
    marginBottom: 8,
    lineHeight: 22,
  },
  templePhone: {
    fontSize: 15,
    color: '#666',
    marginBottom: 4,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 16,
    marginTop: 8,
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
    backgroundColor: '#f8f9fa',
    padding: 18,
    borderRadius: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#1976d2',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  eventDate: {
    fontSize: 15,
    color: '#1976d2',
    marginBottom: 10,
    fontWeight: '600',
  },
  eventDescription: {
    fontSize: 15,
    color: '#666',
    marginBottom: 16,
    lineHeight: 22,
  },
  calendarButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  calendarButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 15,
  },
  commentsSection: {
    marginBottom: 24,
  },
  commentCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  commentUser: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 6,
  },
  commentText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  commentDate: {
    fontSize: 13,
    color: '#999',
  },
  addCommentSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 2,
    borderTopColor: '#e0e0e0',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
  },
  addCommentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
    fontSize: 15,
    backgroundColor: 'white',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  addCommentButton: {
    backgroundColor: '#1976d2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addCommentButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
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
    padding: 16,
    borderRadius: 8,
  },
  copyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 16,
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
});

export default MapScreen;
