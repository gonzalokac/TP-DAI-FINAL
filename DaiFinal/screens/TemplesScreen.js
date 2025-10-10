import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { getTemplos, getComentariosByTemplo, addComentario } from '../services/database';

const TemplesScreen = () => {
  const [templos, setTemplos] = useState([]);
  const [selectedTemplo, setSelectedTemplo] = useState(null);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [loading, setLoading] = useState(true);
  const [comentarios, setComentarios] = useState([]);

  useEffect(() => {
    loadTemplos();
  }, []);

  const loadTemplos = async () => {
    try {
      setLoading(true);
      const data = await getTemplos();
      setTemplos(data);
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

  const agregarComentario = async (temploId) => {
    if (!nuevoComentario.trim() || !nombreUsuario.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    const nuevoComentarioObj = {
      templo_id: temploId,
      usuario: nombreUsuario,
      texto: nuevoComentario,
      fecha: new Date().toISOString().split('T')[0],
    };

    const result = await addComentario(nuevoComentarioObj);
    
    if (result) {
      await loadComentarios(temploId);
      setNuevoComentario('');
      setNombreUsuario('');
      Alert.alert('Éxito', 'Comentario agregado correctamente');
    } else {
      Alert.alert('Error', 'No se pudo agregar el comentario');
    }
  };

  const copiarInformacionTemplo = async (templo) => {
    const servicios = templo.servicios ? (Array.isArray(templo.servicios) ? templo.servicios.join(', ') : templo.servicios) : '';
    const infoText = `${templo.nombre}\n${templo.direccion}\nTeléfono: ${templo.telefono}${templo.horarios ? `\nHorarios: ${templo.horarios}` : ''}${servicios ? `\nServicios: ${servicios}` : ''}`;
    await Clipboard.setStringAsync(infoText);
    Alert.alert('Copiado', 'Información del templo copiada al portapapeles');
  };

  const renderComentario = ({item}) => (
    <View style={styles.comentarioCard}>
      <Text style={styles.comentarioUsuario}>{item.usuario}</Text>
      <Text style={styles.comentarioTexto}>{item.texto}</Text>
      <Text style={styles.comentarioFecha}>{item.fecha}</Text>
    </View>
  );

  const renderTemplo = ({item}) => (
    <TouchableOpacity
      style={styles.temploCard}
      onPress={async () => {
        setSelectedTemplo(item);
        await loadComentarios(item.id);
      }}>
      <Text style={styles.temploNombre}>{item.nombre}</Text>
      <Text style={styles.temploDireccion}>{item.direccion}</Text>
      <Text style={styles.temploTelefono}>{item.telefono}</Text>
      <View style={styles.temploFooter}>
        <Text style={styles.comentariosCount}>Ver detalles</Text>
        <Icon name="chevron-right" size={20} color="#1976d2" />
      </View>
    </TouchableOpacity>
  );

  if (selectedTemplo) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedTemplo(null)}>
            <Icon name="arrow-back" size={24} color="#1976d2" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedTemplo.nombre}</Text>
          <TouchableOpacity
            style={styles.copyButton}
            onPress={() => copiarInformacionTemplo(selectedTemplo)}>
            <Icon name="content-copy" size={24} color="#1976d2" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.detailContainer}>
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Información</Text>
            <Text style={styles.detailText}>{selectedTemplo.descripcion}</Text>
            <Text style={styles.detailLabel}>Dirección:</Text>
            <Text style={styles.detailText}>{selectedTemplo.direccion}</Text>
            <Text style={styles.detailLabel}>Teléfono:</Text>
            <Text style={styles.detailText}>{selectedTemplo.telefono}</Text>
            <Text style={styles.detailLabel}>Horarios:</Text>
            <Text style={styles.detailText}>{selectedTemplo.horarios}</Text>
          </View>

          {selectedTemplo.servicios && (
            <View style={styles.servicesSection}>
              <Text style={styles.sectionTitle}>Servicios</Text>
              {Array.isArray(selectedTemplo.servicios) ? (
                selectedTemplo.servicios.map((servicio, index) => (
                  <Text key={index} style={styles.serviceItem}>
                    • {servicio}
                  </Text>
                ))
              ) : (
                <Text style={styles.serviceItem}>• {selectedTemplo.servicios}</Text>
              )}
            </View>
          )}

          <View style={styles.commentsSection}>
            <Text style={styles.sectionTitle}>
              Comentarios ({comentarios.length})
            </Text>
            <FlatList
              data={comentarios}
              renderItem={renderComentario}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
            />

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
                onPress={() => agregarComentario(selectedTemplo.id)}>
                <Text style={styles.addCommentButtonText}>
                  Agregar Comentario
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Cargando templos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Templos Judíos</Text>
      <FlatList
        data={templos}
        renderItem={renderTemplo}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
    textAlign: 'center',
    marginVertical: 20,
  },
  listContainer: {
    padding: 16,
  },
  temploCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 6,
  },
  temploNombre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  temploDireccion: {
    fontSize: 15,
    color: '#666',
    marginBottom: 6,
    lineHeight: 22,
  },
  temploTelefono: {
    fontSize: 15,
    color: '#666',
    marginBottom: 12,
  },
  temploFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  comentariosCount: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  copyButton: {
    marginLeft: 16,
    padding: 4,
  },
  detailContainer: {
    flex: 1,
    padding: 16,
  },
  infoSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 16,
  },
  detailText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 10,
    lineHeight: 24,
  },
  detailLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    marginBottom: 6,
  },
  servicesSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  serviceItem: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
    lineHeight: 24,
  },
  commentsSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  comentarioCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  comentarioUsuario: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 6,
  },
  comentarioTexto: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  comentarioFecha: {
    fontSize: 13,
    color: '#999',
  },
  addCommentSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 2,
    borderTopColor: '#e0e0e0',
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
});

export default TemplesScreen;
