/**
 * Extrae el ID de video de YouTube de una URL
 * @param {string} url - URL de YouTube
 * @returns {string|null} - ID del video o null si no es válido
 */
export const getYoutubeVideoId = (url) => {
  if (!url) return null;
  
  // Patrones de URLs de YouTube
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
    /youtube\.com\/.*[?&]v=([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
};

/**
 * Verifica si una URL es de YouTube
 * @param {string} url - URL a verificar
 * @returns {boolean}
 */
export const isYoutubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

