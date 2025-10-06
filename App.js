import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

// Importar las pantallas
import MapScreen from './src/screens/MapScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import TemplesScreen from './src/screens/TemplesScreen';
import VideosScreen from './src/screens/VideosScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen 
          name="Mapa" 
          component={MapScreen}
          options={{
            tabBarIcon: () => <Text>🗺️</Text>
          }}
        />
        <Tab.Screen 
          name="Calendario" 
          component={CalendarScreen}
          options={{
            tabBarIcon: () => <Text>📅</Text>
          }}
        />
        <Tab.Screen 
          name="Templos" 
          component={TemplesScreen}
          options={{
            tabBarIcon: () => <Text>🏛️</Text>
          }}
        />
        <Tab.Screen 
          name="Videos" 
          component={VideosScreen}
          options={{
            tabBarIcon: () => <Text>🎥</Text>
          }}
        />
      </Tab.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
