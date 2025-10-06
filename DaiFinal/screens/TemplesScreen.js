import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';

const TemplesScreen = () => {
  const [templos, setTemplos] = useState([
    {
      id: 1,
      nombre: 'Templo Libertad',
      direccion: 'Libertad 769, CABA',
      telefono: '+54 11 4372-2474',
      descripcion: 'La sinagoga más antigua de Buenos Aires, fundada en 1897. Un lugar histórico con arquitectura impresionante.',
      servicios: ['Kabalat Shabat', 'Servicios de Rosh Hashaná', 'Yom Kippur'],
      horarios: 'Viernes 19:00, Sábados 10:00',
      comentarios: [
        {id: 1, usuario: 'Juan Pérez', texto: 'Hermoso templo con mucha historia. Los servicios son muy emotivos.', fecha: '2024-01-10'},
        {id: 2, usuario: 'María González', texto: 'Excelente lugar para orar y aprender sobre la tradición judía.', fecha: '2024-01-08'},
      ],
    },
    {
      id: 2,
      nombre: 'Templo Beth El',
      direccion: 'Palermo, CABA',
      telefono: '+54 11 4833-4343',
      descripcion: 'Comunidad judía moderna en Palermo con actividades para todas las edades.',
      servicios: ['Servicios regulares', 'Celebración de Purim', 'Clases de hebreo'],
      horarios: 'Viernes 18:30, Sábados 09:30',
      comentarios: [
        {id: 3, usuario: 'Carlos Rodríguez', texto: 'Muy acogedor y moderno. Las clases de hebreo son excelentes.', fecha: '2024-01-05'},
      ],
    },
    {
      id: 3,
      nombre: 'Templo Or Torah',
      direccion: 'Belgrano, CABA',
      telefono: '+54 11 4788-1234',
      descripcion: 'Centro comunitario en Belgrano con enfoque en educación y tradición.',
      servicios: ['Clases de Torá', 'Celebración de Hanukkah', 'Actividades juveniles'],
      horarios: 'Viernes 19:30, Sábados 10:30',
      comentarios: [
        {id: 4, usuario: 'Ana Martínez', texto: 'Excelentes clases y actividades para toda la familia.', fecha: '2024-01-03'},
      ],
    },
  ]);

  const [selectedTemplo, setSelectedTemplo] = useState(null);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');

  const agregarComentario = (temploId) => {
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
        templo.id === temploId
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

  const copiarInformacionTemplo = async (templo) => {
    const infoText = `${templo.nombre}\n${templo.direccion}\nTeléfono: ${templo.telefono}\nHorarios: ${templo.horarios}\nServicios: ${templo.servicios.join(', ')}`;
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
      onPress={() => setSelectedTemplo(item)}>
      <Text style={styles.temploNombre}>{item.nombre}</Text>
      <Text style={styles.temploDireccion}>{item.direccion}</Text>
      <Text style={styles.temploTelefono}>{item.telefono}</Text>
      <View style={styles.temploFooter}>
        <Text style={styles.comentariosCount}>
          {item.comentarios.length} comentarios
        </Text>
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

          <View style={styles.servicesSection}>
            <Text style={styles.sectionTitle}>Servicios</Text>
            {selectedTemplo.servicios.map((servicio, index) => (
              <Text key={index} style={styles.serviceItem}>
                • {servicio}
              </Text>
            ))}
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.sectionTitle}>
              Comentarios ({selectedTemplo.comentarios.length})
            </Text>
            <FlatList
              data={selectedTemplo.comentarios}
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    textAlign: 'center',
    marginVertical: 16,
  },
  listContainer: {
    padding: 16,
  },
  temploCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  temploNombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  temploDireccion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  temploTelefono: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  temploFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comentariosCount: {
    fontSize: 12,
    color: '#1976d2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  copyButton: {
    marginLeft: 16,
  },
  detailContainer: {
    flex: 1,
    padding: 16,
  },
  infoSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  servicesSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  serviceItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  commentsSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  comentarioCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  comentarioUsuario: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 4,
  },
  comentarioTexto: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  comentarioFecha: {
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
});

export default TemplesScreen;
