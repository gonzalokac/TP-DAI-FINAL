import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {Calendar, LocaleConfig} from 'react-native-calendars';
import * as Clipboard from 'expo-clipboard';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getEventos, getTemplosSimple } from '../services/database';

LocaleConfig.locales['es'] = {
  monthNames: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ],
  monthNamesShort: [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ],
  dayNames: [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
  ],
  dayNamesShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  today: 'Hoy',
};
LocaleConfig.defaultLocale = 'es';

// Colores por templo
const TEMPLO_COLORS = {
  1: '#1976d2',   // Templo Libertad - Azul
  2: '#4CAF50',   // Comunidad Amijai - Verde
  3: '#FF9800',   // Or Torah - Naranja
  4: '#9C27B0',   // Jabad Central - Morado
  5: '#F44336',   // Iona / Ajiezer - Rojo
  6: '#FF5722',   // Beth El - Naranja Oscuro
  7: '#607D8B',   // Hebraica - Gris Azulado
  8: '#8BC34A',   // AMIA - Verde Claro
  9: '#CDDC39',   // Bet Jail - Lima
  10: '#673AB7',  // NCI Emanu-El - Morado Profundo
  11: '#009688',  // Beit Jabad Villa Crespo - Verde Azulado
};

const CalendarScreen = ({ route }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [markedDates, setMarkedDates] = useState({});
  const [eventos, setEventos] = useState({});
  const [loading, setLoading] = useState(true);
  const [templosConEventos, setTemplosConEventos] = useState(new Set());
  const [templosNombres, setTemplosNombres] = useState({});
  const [highlightedEventId, setHighlightedEventId] = useState(null);
  const scrollViewRef = useRef(null);
  const eventRefs = useRef({});

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Si viene una fecha desde MapScreen, seleccionarla automáticamente
    if (route?.params?.selectedDate) {
      setSelectedDate(route.params.selectedDate);
      if (route?.params?.eventoId) {
        setHighlightedEventId(route.params.eventoId);
        // Esperar un poco para que se renderice y hacer scroll
        setTimeout(() => {
          scrollToEvent(route.params.eventoId);
        }, 500);
      }
    }
  }, [route?.params?.selectedDate, route?.params?.eventoId]);

  const loadData = async () => {
    await Promise.all([loadEventos(), loadTemplos()]);
  };

  const loadTemplos = async () => {
    try {
      const data = await getTemplosSimple();
      const nombresMap = {};
      data.forEach(templo => {
        nombresMap[templo.id] = templo.nombre;
      });
      setTemplosNombres(nombresMap);
    } catch (error) {
      console.error('Error cargando templos:', error);
    }
  };

  const loadEventos = async () => {
    try {
      setLoading(true);
      const data = await getEventos();
      
      // Organizar eventos por fecha
      const eventosPorFecha = {};
      const templosSet = new Set();
      
      data.forEach(evento => {
        const fecha = evento.fecha;
        if (!eventosPorFecha[fecha]) {
          eventosPorFecha[fecha] = [];
        }
        eventosPorFecha[fecha].push(evento);
        templosSet.add(evento.templo_id);
      });
      
      setEventos(eventosPorFecha);
      setTemplosConEventos(templosSet);
    } catch (error) {
      console.error('Error cargando eventos:', error);
      Alert.alert('Error', 'No se pudieron cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  const getMarkedDates = () => {
    const marked = {};
    Object.keys(eventos).forEach(date => {
      const eventosDelDia = eventos[date];
      // Obtener colores de los templos que tienen eventos este día
      const dots = eventosDelDia.map(evento => ({
        color: TEMPLO_COLORS[evento.templo_id] || '#1976d2',
      }));
      
      marked[date] = {
        marked: true,
        dots: dots.slice(0, 3), // Máximo 3 puntos para no saturar
      };
    });
    return marked;
  };

  const onDayPress = day => {
    setSelectedDate(day.dateString);
  };

  const copyEventToClipboard = async evento => {
    const eventText = `${evento.titulo}\nTemplo: ${evento.templo_nombre || evento.templo}${evento.hora ? `\nHora: ${evento.hora}` : ''}${evento.descripcion ? `\nDescripción: ${evento.descripcion}` : ''}`;
    await Clipboard.setStringAsync(eventText);
    Alert.alert('Copiado', 'Información del evento copiada al portapapeles');
  };

  const getEventsForDate = date => {
    return eventos[date] || [];
  };

  const scrollToEvent = (eventoId) => {
    if (eventRefs.current[eventoId]) {
      eventRefs.current[eventoId].measureLayout(
        scrollViewRef.current,
        (x, y) => {
          scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
        },
        () => {}
      );
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Cargando eventos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={onDayPress}
        markingType={'multi-dot'}
        markedDates={{
          ...getMarkedDates(),
          [selectedDate]: {
            ...getMarkedDates()[selectedDate],
            selected: true,
            selectedColor: '#1976d2',
          },
        }}
        theme={{
          selectedDayBackgroundColor: '#1976d2',
          todayTextColor: '#1976d2',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          arrowColor: '#1976d2',
          monthTextColor: '#1976d2',
          indicatorColor: '#1976d2',
          textDayFontWeight: '300',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '300',
          textDayFontSize: 16,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 13,
        }}
      />

      {selectedDate && (
        <ScrollView 
          ref={scrollViewRef}
          style={styles.eventsContainer}>
          <Text style={styles.eventsTitle}>
            Eventos del {selectedDate}
          </Text>
          {getEventsForDate(selectedDate).length > 0 ? (
            getEventsForDate(selectedDate).map(evento => (
              <View 
                key={evento.id}
                ref={ref => eventRefs.current[evento.id] = ref}
                style={[
                  styles.eventCard,
                  { borderLeftColor: TEMPLO_COLORS[evento.templo_id] || '#1976d2' },
                  highlightedEventId === evento.id && styles.highlightedEventCard
                ]}>
                <Text style={styles.eventTitle}>{evento.titulo}</Text>
                <Text 
                  style={[
                    styles.eventTemple,
                    { color: TEMPLO_COLORS[evento.templo_id] || '#1976d2' }
                  ]}>
                  {evento.templo_nombre || evento.templo}
                </Text>
                {evento.hora && (
                  <Text style={styles.eventTime}>Hora: {evento.hora}</Text>
                )}
                {evento.descripcion && (
                  <Text style={styles.eventDescription}>
                    {evento.descripcion}
                  </Text>
                )}
                <TouchableOpacity
                  style={[
                    styles.copyEventButton,
                    { backgroundColor: TEMPLO_COLORS[evento.templo_id] || '#1976d2' }
                  ]}
                  onPress={() => copyEventToClipboard(evento)}>
                  <Text style={styles.copyEventButtonText}>
                    Copiar Evento
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.noEventsText}>
              No hay eventos programados para esta fecha
            </Text>
          )}
        </ScrollView>
      )}

      {/* Leyenda de colores */}
      <View style={styles.legendContainer}>
        <Text style={styles.legendTitle}>Templos:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Array.from(templosConEventos).sort().map(temploId => (
            <View key={temploId} style={styles.legendItem}>
              <View 
                style={[
                  styles.legendDot, 
                  { backgroundColor: TEMPLO_COLORS[temploId] || '#1976d2' }
                ]} 
              />
              <Text style={styles.legendText}>
                {templosNombres[temploId] || `Templo ${temploId}`}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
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
  eventsContainer: {
    flex: 1,
    padding: 24,
  },
  eventsTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976d2',
    marginBottom: 24,
    letterSpacing: 0.5,
  },
  eventCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    borderLeftWidth: 6,
    borderLeftColor: '#1976d2',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  highlightedEventCard: {
    backgroundColor: '#f0f8ff',
    borderWidth: 3,
    borderColor: '#1976d2',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 12,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  eventTemple: {
    fontSize: 17,
    color: '#1976d2',
    marginBottom: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  eventTime: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 16,
    fontWeight: '600',
  },
  eventDescription: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 20,
    lineHeight: 26,
    fontWeight: '500',
  },
  copyEventButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  copyEventButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  noEventsText: {
    fontSize: 18,
    color: '#4a5568',
    textAlign: 'center',
    marginTop: 40,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  legendContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  legendTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f7fafc',
    borderRadius: 8,
    marginBottom: 8,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#4a5568',
    fontWeight: '600',
  },
});

export default CalendarScreen;
