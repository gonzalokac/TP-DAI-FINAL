import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import Video from 'react-native-video';
import * as Clipboard from 'expo-clipboard';
import Icon from 'react-native-vector-icons/MaterialIcons';

const {width: screenWidth} = Dimensions.get('window');

const VideosScreen = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const videos = [
    {
      id: 1,
      title: 'Templo Libertad - Historia y Arquitectura',
      templo: 'Templo Libertad',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      description: 'Un recorrido histórico por la sinagoga más antigua de Buenos Aires',
      duracion: '5:30',
    },
    {
      id: 2,
      title: 'Servicio de Kabalat Shabat',
      templo: 'Templo Beth El',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      description: 'Celebración del Shabat en la comunidad de Palermo',
      duracion: '8:15',
    },
    {
      id: 3,
      title: 'Clases de Torá - Templo Or Torah',
      templo: 'Templo Or Torah',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      description: 'Sesión de estudio de la Torá para la comunidad',
      duracion: '12:45',
    },
    {
      id: 4,
      title: 'Celebración de Purim',
      templo: 'Templo Beth El',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      description: 'Fiesta de Purim con música y comida tradicional',
      duracion: '6:20',
    },
    {
      id: 5,
      title: 'Encendido de Velas de Hanukkah',
      templo: 'Templo Or Torah',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      description: 'Ceremonia de encendido de las velas de Hanukkah',
      duracion: '4:10',
    },
  ];

  const copiarInformacionVideo = async (video) => {
    const videoText = `${video.title}\nTemplo: ${video.templo}\nDescripción: ${video.description}\nDuración: ${video.duracion}`;
    await Clipboard.setStringAsync(videoText);
    Alert.alert('Copiado', 'Información del video copiada al portapapeles');
  };

  const reproducirVideo = (video) => {
    setSelectedVideo(video);
    setIsPlaying(true);
  };

  const cerrarVideo = () => {
    setSelectedVideo(null);
    setIsPlaying(false);
  };

  const renderVideoCard = (video) => (
    <View key={video.id} style={styles.videoCard}>
      <View style={styles.videoThumbnail}>
        <Icon name="play-circle-filled" size={60} color="#1976d2" />
        <Text style={styles.duracionBadge}>{video.duracion}</Text>
      </View>
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle}>{video.title}</Text>
        <Text style={styles.videoTemplo}>{video.templo}</Text>
        <Text style={styles.videoDescription}>{video.description}</Text>
        <View style={styles.videoActions}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => reproducirVideo(video)}>
            <Icon name="play-arrow" size={20} color="white" />
            <Text style={styles.playButtonText}>Reproducir</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.copyButton}
            onPress={() => copiarInformacionVideo(video)}>
            <Icon name="content-copy" size={20} color="#1976d2" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Videos de Templos</Text>
      
      <ScrollView style={styles.videosContainer}>
        {videos.map(video => renderVideoCard(video))}
      </ScrollView>

      {selectedVideo && (
        <View style={styles.videoModal}>
          <View style={styles.videoHeader}>
            <Text style={styles.modalTitle}>{selectedVideo.title}</Text>
            <TouchableOpacity onPress={cerrarVideo}>
              <Icon name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.videoContainer}>
            <Video
              source={{uri: selectedVideo.url}}
              style={styles.video}
              controls={true}
              resizeMode="contain"
              onLoad={() => setIsPlaying(true)}
              onError={(error) => {
                console.log('Error de video:', error);
                Alert.alert('Error', 'No se pudo cargar el video');
              }}
            />
          </View>
          
          <View style={styles.videoDetails}>
            <Text style={styles.modalTemplo}>{selectedVideo.templo}</Text>
            <Text style={styles.modalDescription}>{selectedVideo.description}</Text>
            <Text style={styles.modalDuracion}>Duración: {selectedVideo.duracion}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    textAlign: 'center',
    marginVertical: 16,
  },
  videosContainer: {
    flex: 1,
    padding: 16,
  },
  videoCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden',
  },
  videoThumbnail: {
    height: 200,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  duracionBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
  },
  videoInfo: {
    padding: 16,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  videoTemplo: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  videoActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: '#1976d2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  playButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  copyButton: {
    padding: 8,
  },
  videoModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'black',
    zIndex: 1000,
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 16,
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  video: {
    width: screenWidth,
    height: screenWidth * 0.56, // 16:9 aspect ratio
  },
  videoDetails: {
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalTemplo: {
    color: '#1976d2',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalDescription: {
    color: 'white',
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  modalDuracion: {
    color: '#ccc',
    fontSize: 12,
  },
});

export default VideosScreen;
