import React, {useState, useEffect} from 'react';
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
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import * as Clipboard from 'expo-clipboard';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const MapScreen = ({navigation}) => {
  const [region, setRegion] = useState({
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [templos, setTemplos] = useState([
    {
      id: 1,
      title: 'Templo Libertad',
      description: 'Sinagoga histórica en el centro de Buenos Aires, fundada en 1897',
      latitude: -34.6037,
      longitude: -58.3816,
      direccion: 'Libertad 769, CABA',
      telefono: '+54 11 4372-2474',
      proximoEvento: {
        titulo: 'Kabalat Shabat',
        fecha: '2024-01-15',
        hora: '19:00',
        descripcion: 'Servicio de bienvenida al Shabat',
      },
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      comentarios: [
        {id: 1, usuario: 'Juan Pérez', texto: 'Hermoso templo con mucha historia. Los servicios son muy emotivos.', fecha: '2024-01-10'},
        {id: 2, usuario: 'María González', texto: 'Excelente lugar para orar y aprender sobre la tradición judía.', fecha: '2024-01-08'},
      ],
    },
    {
      id: 2,
      title: 'Templo Beth El',
      description: 'Comunidad judía moderna en Palermo con actividades para todas las edades',
      latitude: -34.5889,
      longitude: -58.3974,
      direccion: 'Palermo, CABA',
      telefono: '+54 11 4833-4343',
      proximoEvento: {
        titulo: 'Celebración de Purim',
        fecha: '2024-01-25',
        hora: '18:30',
        descripcion: 'Fiesta de Purim con comida y música',
      },
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      comentarios: [
        {id: 3, usuario: 'Carlos Rodríguez', texto: 'Muy acogedor y moderno. Las clases de hebreo son excelentes.', fecha: '2024-01-05'},
      ],
    },
    {
      id: 3,
      title: 'Templo Or Torah',
      description: 'Centro comunitario en Belgrano con enfoque en educación y tradición',
      latitude: -34.5627,
      longitude: -58.4584,
      direccion: 'Belgrano, CABA',
      telefono: '+54 11 4788-1234',
      proximoEvento: {
        titulo: 'Clases de Torá',
        fecha: '2024-01-20',
        hora: '10:00',
        descripcion: 'Estudio semanal de la Torá',
      },
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      comentarios: [
        {id: 4, usuario: 'Ana Martínez', texto: 'Excelentes clases y actividades para toda la familia.', fecha: '2024-01-03'},
      ],
    },
  ]);

  const [selectedTemplo, setSelectedTemplo] = useState(null);
  const [showTemploModal, setShowTemploModal] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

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

  const onMarkerPress = (templo) => {
    setSelectedTemplo(templo);
    setShowTemploModal(true);
  };

  const onMapPress = () => {
    setSelectedTemplo(null);
    setShowTemploModal(false);
  };

  const agregarComentario = () => {
    if (!nuevoComentario.trim() || !nombreUsuario.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    const nuevoComentarioObj = {
      id: Date.now(),
      usuario: nombreUsuario,
      texto: nuevoComentario,
      fecha: new Date().toISOString().split('T')[0],
    };

    setTemplos(prevTemplos =>
      prevTemplos.map(templo =>
        templo.id === selectedTemplo.id
          ? {
              ...templo,
              comentarios: [...templo.comentarios, nuevoComentarioObj],
            }
          : templo,
      ),
    );

    setNuevoComentario('');
    setNombreUsuario('');
    Alert.alert('Éxito', 'Comentario agregado correctamente');
  };

  const irAlCalendario = () => {
    setShowTemploModal(false);
    navigation.navigate('Calendario');
  };

  const reproducirVideo = () => {
    setIsVideoPlaying(true);
  };

  const cerrarVideo = () => {
    setIsVideoPlaying(false);
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        onPress={onMapPress}
        showsUserLocation={true}
        showsMyLocationButton={true}>
        {templos.map(templo => (
          <Marker
            key={templo.id}
            coordinate={{
              latitude: templo.latitude,
              longitude: templo.longitude,
            }}
            title={templo.title}
            description={templo.description}
            onPress={() => onMarkerPress(templo)}
          />
        ))}
      </MapView>

      <Modal
        visible={showTemploModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTemploModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedTemplo?.title}</Text>
              <TouchableOpacity onPress={() => setShowTemploModal(false)}>
                <Icon name="close" size={24} color="#1976d2" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.templeInfo}>
                <Text style={styles.templeDescription}>
                  {selectedTemplo?.description}
                </Text>
                <Text style={styles.templeAddress}>
                  📍 {selectedTemplo?.direccion}
                </Text>
                <Text style={styles.templePhone}>
                  📞 {selectedTemplo?.telefono}
                </Text>
              </View>

              <View style={styles.videoSection}>
                <Text style={styles.sectionTitle}>Video del Templo</Text>
                <TouchableOpacity
                  style={styles.videoThumbnail}
                  onPress={reproducirVideo}>
                  <Icon name="play-circle-filled" size={60} color="#1976d2" />
                  <Text style={styles.playText}>Reproducir Video</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.eventSection}>
                <Text style={styles.sectionTitle}>Próximo Evento</Text>
                <View style={styles.eventCard}>
                  <Text style={styles.eventTitle}>
                    {selectedTemplo?.proximoEvento.titulo}
                  </Text>
                  <Text style={styles.eventDate}>
                    📅 {selectedTemplo?.proximoEvento.fecha} a las {selectedTemplo?.proximoEvento.hora}
                  </Text>
                  <Text style={styles.eventDescription}>
                    {selectedTemplo?.proximoEvento.descripcion}
                  </Text>
                  <TouchableOpacity
                    style={styles.calendarButton}
                    onPress={irAlCalendario}>
                    <Icon name="calendar-today" size={20} color="white" />
                    <Text style={styles.calendarButtonText}>
                      Ver en Calendario
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.commentsSection}>
                <Text style={styles.sectionTitle}>
                  Comentarios ({selectedTemplo?.comentarios.length})
                </Text>
                {selectedTemplo?.comentarios.map(comentario => (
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

      {isVideoPlaying && selectedTemplo && (
        <Modal
          visible={isVideoPlaying}
          animationType="fade"
          transparent={false}>
          <View style={styles.videoModal}>
            <View style={styles.videoHeader}>
              <Text style={styles.videoTitle}>{selectedTemplo.title}</Text>
              <TouchableOpacity onPress={cerrarVideo}>
                <Icon name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>
            <Video
              source={{uri: selectedTemplo.video}}
              style={styles.video}
              controls={true}
              resizeMode="contain"
              onError={(error) => {
                console.log('Error de video:', error);
                Alert.alert('Error', 'No se pudo cargar el video');
              }}
            />
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
    flex: 1,
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  templeInfo: {
    marginBottom: 20,
  },
  templeDescription: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
    lineHeight: 22,
  },
  templeAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  templePhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 12,
  },
  videoSection: {
    marginBottom: 20,
  },
  videoThumbnail: {
    height: 120,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  playText: {
    marginTop: 8,
    fontSize: 14,
    color: '#1976d2',
    fontWeight: 'bold',
  },
  eventSection: {
    marginBottom: 20,
  },
  eventCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1976d2',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  eventDate: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  calendarButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  calendarButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  commentsSection: {
    marginBottom: 20,
  },
  commentCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  commentUser: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  commentDate: {
    fontSize: 12,
    color: '#666',
  },
  addCommentSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addCommentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  addCommentButton: {
    backgroundColor: '#1976d2',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  addCommentButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  copyButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 6,
  },
  copyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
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
});

export default MapScreen;
