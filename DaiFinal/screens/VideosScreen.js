import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Video } from 'expo-av';
import YoutubePlayer from 'react-native-youtube-iframe';
import * as Clipboard from 'expo-clipboard';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getVideos } from '../services/database';
import { getYoutubeVideoId, isYoutubeUrl } from '../utils/youtubeHelper';

const {width: screenWidth} = Dimensions.get('window');

const VideosScreen = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef(null);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      setLoading(true);
      const data = await getVideos();
      setVideos(data);
    } catch (error) {
      console.error('Error cargando videos:', error);
      Alert.alert('Error', 'No se pudieron cargar los videos');
    } finally {
      setLoading(false);
    }
  };

  const copiarInformacionVideo = async (video) => {
    const videoText = `${video.titulo || video.title}\nTemplo: ${video.templo_nombre || video.templo}\nDescripción: ${video.descripcion || video.description}${video.duracion ? `\nDuración: ${video.duracion}` : ''}`;
    await Clipboard.setStringAsync(videoText);
    Alert.alert('Copiado', 'Información del video copiada al portapapeles');
  };

  const reproducirVideo = async (video) => {
    setSelectedVideo(selectedVideo?.id === video.id ? null : video);
  };

  const renderVideoCard = (video) => {
    return (
      <View key={video.id} style={styles.videoCard}>
        {/* Reproductor de video siempre visible */}
        <View style={styles.videoPlayerContainer}>
          {isYoutubeUrl(video.video_url || video.url) ? (
            <YoutubePlayer
              height={220}
              videoId={getYoutubeVideoId(video.video_url || video.url)}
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
              source={{ uri: video.video_url || video.url }}
              style={styles.videoPlayer}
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
        
        {/* Información del video */}
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle}>{video.titulo || video.title}</Text>
          <Text style={styles.videoTemplo}>{video.templo_nombre || video.templo}</Text>
          <Text style={styles.videoDescription}>{video.descripcion || video.description}</Text>
          <View style={styles.videoActions}>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={() => copiarInformacionVideo(video)}>
              <Text style={styles.copyButtonText}>Copiar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Cargando videos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Videos de Templos</Text>
      
      <ScrollView style={styles.videosContainer}>
        {videos.length > 0 ? (
          videos.map(video => renderVideoCard(video))
        ) : (
          <Text style={styles.noVideosText}>No hay videos disponibles</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  noVideosText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1976d2',
    textAlign: 'center',
    marginVertical: 24,
    letterSpacing: 0.5,
  },
  videosContainer: {
    flex: 1,
    padding: 20,
  },
  videoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  videoInfo: {
    padding: 24,
  },
  videoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 12,
    lineHeight: 26,
    letterSpacing: 0.3,
  },
  videoTemplo: {
    fontSize: 16,
    color: '#1976d2',
    marginBottom: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  videoDescription: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 20,
    lineHeight: 26,
    fontWeight: '500',
  },
  videoActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f7fafc',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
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
  copyButtonText: {
    marginLeft: 8,
    color: '#1976d2',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.3,
  },
  videoPlayerContainer: {
    width: '100%',
    height: 220,
    backgroundColor: '#000',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  youtubeWebView: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  videoPlayer: {
    width: '100%',
    height: 220,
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
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  modalTitle: {
    color: 'white',
    fontSize: 18,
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
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  modalTemplo: {
    color: '#64B5F6',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalDescription: {
    color: 'white',
    fontSize: 15,
    marginBottom: 10,
    lineHeight: 24,
  },
  modalDuracion: {
    color: '#ccc',
    fontSize: 14,
  },
});

export default VideosScreen;
