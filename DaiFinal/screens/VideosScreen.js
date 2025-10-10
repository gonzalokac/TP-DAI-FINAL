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
              <Icon name="content-copy" size={20} color="#1976d2" />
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
    backgroundColor: '#f5f5f5',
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
    textAlign: 'center',
    marginVertical: 20,
  },
  videosContainer: {
    flex: 1,
    padding: 16,
  },
  videoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 6,
    overflow: 'hidden',
  },
  videoInfo: {
    padding: 20,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 24,
  },
  videoTemplo: {
    fontSize: 15,
    color: '#1976d2',
    marginBottom: 10,
    fontWeight: '600',
  },
  videoDescription: {
    fontSize: 15,
    color: '#666',
    marginBottom: 16,
    lineHeight: 24,
  },
  videoActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  copyButtonText: {
    marginLeft: 6,
    color: '#1976d2',
    fontWeight: '600',
    fontSize: 14,
  },
  videoPlayerContainer: {
    width: '100%',
    height: 220,
    backgroundColor: '#000',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  youtubeWebView: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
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
