import { supabase } from '../config/supabase';

// Obtener todos los templos con sus ubicaciones
export const getTemplos = async () => {
  try {
    const { data, error } = await supabase
      .from('templos')
      .select('*');
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error obteniendo templos:', error);
    return [];
  }
};

// Obtener videos (desde la tabla templos)
export const getVideos = async () => {
  try {
    const { data, error } = await supabase
      .from('templos')
      .select('id, nombre, descripcion, video_url')
      .not('video_url', 'is', null);
    
    if (error) throw error;
    
    // Transformar los datos para que coincidan con el formato esperado
    return data.map(templo => ({
      id: templo.id,
      titulo: `Video de ${templo.nombre}`,
      templo_nombre: templo.nombre,
      descripcion: templo.descripcion || 'Video del templo',
      video_url: templo.video_url,
    }));
  } catch (error) {
    console.error('Error obteniendo videos:', error);
    return [];
  }
};

// Obtener eventos con información del templo
export const getEventos = async () => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .select(`
        *,
        templos (
          id,
          nombre
        )
      `);
    
    if (error) throw error;
    
    // Transformar para agregar nombre del templo
    return data.map(evento => ({
      ...evento,
      templo_nombre: evento.templos?.nombre || 'Templo',
      templo_id: evento.templo_id
    }));
  } catch (error) {
    console.error('Error obteniendo eventos:', error);
    return [];
  }
};

// Obtener el próximo evento de un templo (hoy o futuro)
export const getProximoEvento = async (temploId) => {
  try {
    const hoy = new Date().toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('eventos')
      .select(`
        *,
        templos (
          id,
          nombre
        )
      `)
      .eq('templo_id', temploId)
      .gte('fecha', hoy)
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true })
      .limit(1);
    
    if (error) throw error;
    
    if (data && data.length > 0) {
      return {
        ...data[0],
        templo_nombre: data[0].templos?.nombre || 'Templo',
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error obteniendo próximo evento:', error);
    return null;
  }
};

// Obtener comentarios de un templo
export const getComentariosByTemplo = async (temploId) => {
  try {
    const { data, error } = await supabase
      .from('comentarios')
      .select('*')
      .eq('templo_id', temploId)
      .order('fecha', { ascending: false });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error obteniendo comentarios:', error);
    return [];
  }
};

// Agregar un comentario
export const addComentario = async (comentario) => {
  try {
    const { data, error } = await supabase
      .from('comentarios')
      .insert([comentario])
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error agregando comentario:', error);
    return null;
  }
};

// Actualizar coordenadas de un templo
export const updateTemploCoordinates = async (temploId, latitude, longitude) => {
  try {
    const { data, error } = await supabase
      .from('templos')
      .update({
        latitud: latitude,
        longitud: longitude,
      })
      .eq('id', temploId)
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error actualizando coordenadas:', error);
    return null;
  }
};

// Obtener lista simple de templos (id y nombre)
export const getTemplosSimple = async () => {
  try {
    const { data, error } = await supabase
      .from('templos')
      .select('id, nombre');
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error obteniendo lista de templos:', error);
    return [];
  }
};

// Obtener todos los datos necesarios para la app
export const getAllData = async () => {
  try {
    const [templos, videos, eventos] = await Promise.all([
      getTemplos(),
      getVideos(),
      getEventos()
    ]);
    
    return { templos, videos, eventos };
  } catch (error) {
    console.error('Error obteniendo todos los datos:', error);
    return { templos: [], videos: [], eventos: [] };
  }
};

