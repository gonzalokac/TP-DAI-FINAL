# Templos Judíos App

Una aplicación React Native que muestra templos judíos en Buenos Aires con funcionalidades de mapas, calendario de eventos, videos y comentarios.

## Características

- 🗺️ **Mapas con Google Maps**: Visualiza templos judíos en CABA y alrededores
- 📍 **Geolocalización**: Encuentra templos cercanos a tu ubicación
- 📅 **Calendario de Eventos**: Ve eventos programados en cada templo
- 🎥 **Videos Multimedia**: Reproduce videos de los templos
- 💬 **Sistema de Comentarios**: Agrega y lee comentarios sobre los templos
- 📋 **Clipboard**: Copia información de templos y eventos
- 🔗 **Navegación Integrada**: Botón para ir al calendario desde el mapa

## Tecnologías Utilizadas

- React Native 0.72.6
- Google Maps (react-native-maps)
- Calendario (react-native-calendars)
- Videos (react-native-video)
- Clipboard (@react-native-clipboard/clipboard)
- Navegación (@react-navigation)
- Iconos (react-native-vector-icons)

## Instalación

### Prerrequisitos

- Node.js (versión 16 o superior)
- React Native CLI
- Android Studio (para Android)
- Xcode (para iOS)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd TP-DAI-FINAL
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configuración para Android**
   - Asegúrate de que Android Studio esté instalado
   - Configura las variables de entorno ANDROID_HOME
   - El archivo `android/app/src/main/AndroidManifest.xml` ya incluye la API key de Google Maps

4. **Configuración para iOS**
   - Instala CocoaPods: `sudo gem install cocoapods`
   - Navega a la carpeta ios: `cd ios`
   - Instala las dependencias: `pod install`
   - El archivo `ios/TemplosJudiosApp/AppDelegate.m` ya incluye la configuración de Google Maps

5. **Ejecutar la aplicación**

   Para Android:
   ```bash
   npx react-native run-android
   ```

   Para iOS:
   ```bash
   npx react-native run-ios
   ```

## Estructura del Proyecto

```
src/
├── App.js                 # Componente principal con navegación
├── screens/
│   ├── MapScreen.js       # Pantalla del mapa con templos
│   ├── CalendarScreen.js  # Pantalla del calendario de eventos
│   ├── TemplesScreen.js   # Lista detallada de templos
│   └── VideosScreen.js    # Pantalla de videos multimedia
```

## Funcionalidades por Pantalla

### Mapa (MapScreen)
- Muestra templos judíos en el mapa de Buenos Aires
- Geolocalización para encontrar templos cercanos
- Al tocar un templo muestra:
  - Información detallada del templo
  - Video del templo
  - Próximo evento con botón para ir al calendario
  - Comentarios existentes
  - Formulario para agregar nuevos comentarios
  - Botón para copiar información al clipboard

### Calendario (CalendarScreen)
- Calendario mensual con eventos marcados
- Al seleccionar una fecha muestra los eventos del día
- Botón para copiar información de eventos al clipboard

### Templos (TemplesScreen)
- Lista detallada de todos los templos
- Información completa de cada templo
- Sistema de comentarios
- Funcionalidad de clipboard

### Videos (VideosScreen)
- Galería de videos de templos
- Reproductor de video integrado
- Información de cada video
- Funcionalidad de clipboard

## API Key de Google Maps

La aplicación utiliza la siguiente API key de Google Maps:
`AIzaSyByB84CazRGsic_hFM4aVRXUdvTQreBvr8`

Esta key está configurada en:
- Android: `android/app/src/main/AndroidManifest.xml`
- iOS: `ios/TemplosJudiosApp/AppDelegate.m`

## Permisos Requeridos

- **Ubicación**: Para mostrar templos cercanos al usuario
- **Internet**: Para cargar mapas y videos
- **Cámara/Micrófono**: Para funcionalidades multimedia (opcional)

## Datos de Ejemplo

La aplicación incluye datos de ejemplo de 3 templos judíos en Buenos Aires:
- Templo Libertad (Centro)
- Templo Beth El (Palermo)
- Templo Or Torah (Belgrano)

Cada templo incluye:
- Ubicación exacta
- Información de contacto
- Próximos eventos
- Videos de ejemplo
- Comentarios de usuarios

## Desarrollo

Para agregar nuevos templos, modifica el array `templos` en `src/screens/MapScreen.js`.

Para agregar nuevos eventos, modifica el objeto `eventos` en `src/screens/CalendarScreen.js`.

## Troubleshooting

### Problemas comunes:

1. **Error de Google Maps**: Verifica que la API key esté correctamente configurada
2. **Problemas de ubicación**: Asegúrate de que los permisos de ubicación estén habilitados
3. **Videos no cargan**: Verifica la conexión a internet y las URLs de los videos

## Contribución

Para contribuir al proyecto:
1. Fork el repositorio
2. Crea una rama para tu feature
3. Realiza tus cambios
4. Envía un pull request

## Licencia

Este proyecto está bajo la Licencia MIT.