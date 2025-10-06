import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {Calendar, LocaleConfig} from 'react-native-calendars';
import * as Clipboard from 'expo-clipboard';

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

const CalendarScreen = () => {
  const [selectedDate, setSelectedDate] = useState('');
  const [markedDates, setMarkedDates] = useState({});

  const eventos = {
    '2024-01-15': [
      {
        id: 1,
        titulo: 'Kabalat Shabat',
        templo: 'Templo Libertad',
        hora: '19:00',
        descripcion: 'Servicio de bienvenida al Shabat',
      },
    ],
    '2024-01-20': [
      {
        id: 2,
        titulo: 'Clases de Torá',
        templo: 'Templo Or Torah',
        hora: '10:00',
        descripcion: 'Estudio semanal de la Torá',
      },
    ],
    '2024-01-25': [
      {
        id: 3,
        titulo: 'Celebración de Purim',
        templo: 'Templo Beth El',
        hora: '18:30',
        descripcion: 'Fiesta de Purim con comida y música',
      },
    ],
    '2024-02-10': [
      {
        id: 4,
        titulo: 'Servicio de Rosh Hashaná',
        templo: 'Templo Libertad',
        hora: '09:00',
        descripcion: 'Año Nuevo Judío',
      },
    ],
    '2024-02-15': [
      {
        id: 5,
        titulo: 'Celebración de Hanukkah',
        templo: 'Templo Or Torah',
        hora: '19:30',
        descripcion: 'Encendido de velas de Hanukkah',
      },
    ],
  };

  const getMarkedDates = () => {
    const marked = {};
    Object.keys(eventos).forEach(date => {
      marked[date] = {
        marked: true,
        dotColor: '#1976d2',
        activeOpacity: 0.7,
      };
    });
    return marked;
  };

  const onDayPress = day => {
    setSelectedDate(day.dateString);
  };

  const copyEventToClipboard = async evento => {
    const eventText = `${evento.titulo}\nTemplo: ${evento.templo}\nHora: ${evento.hora}\nDescripción: ${evento.descripcion}`;
    await Clipboard.setStringAsync(eventText);
    Alert.alert('Copiado', 'Información del evento copiada al portapapeles');
  };

  const getEventsForDate = date => {
    return eventos[date] || [];
  };

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={onDayPress}
        markedDates={{
          ...getMarkedDates(),
          [selectedDate]: {
            selected: true,
            selectedColor: '#1976d2',
            selectedTextColor: 'white',
          },
        }}
        theme={{
          selectedDayBackgroundColor: '#1976d2',
          todayTextColor: '#1976d2',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          dotColor: '#1976d2',
          selectedDotColor: 'white',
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
        <ScrollView style={styles.eventsContainer}>
          <Text style={styles.eventsTitle}>
            Eventos del {selectedDate}
          </Text>
          {getEventsForDate(selectedDate).length > 0 ? (
            getEventsForDate(selectedDate).map(evento => (
              <View key={evento.id} style={styles.eventCard}>
                <Text style={styles.eventTitle}>{evento.titulo}</Text>
                <Text style={styles.eventTemple}>{evento.templo}</Text>
                <Text style={styles.eventTime}>Hora: {evento.hora}</Text>
                <Text style={styles.eventDescription}>
                  {evento.descripcion}
                </Text>
                <TouchableOpacity
                  style={styles.copyEventButton}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  eventsContainer: {
    flex: 1,
    padding: 16,
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 16,
  },
  eventCard: {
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
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  eventTemple: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
  },
  copyEventButton: {
    backgroundColor: '#1976d2',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  copyEventButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  noEventsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default CalendarScreen;
