export interface Jugador {
  id_jugador: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  nivel: 'principiante' | 'intermedio' | 'avanzado';
  fecha_registro: string;
  genero?: 'masculino' | 'femenino' | 'no_especificado';
  foto_perfil?: string;
  mano_dominante?: string;
  disponibilidad?: string;
  preferencias_pista?: string;
  notificaciones?: boolean;
}

export interface Pista {
  id_pista: number;
  nombre: string;
  superficie: 'tierra' | 'hierba' | 'dura';
  interior: boolean;
  disponible: boolean;
}

export interface Temporada {
  id_temporada: number;
  nombre: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: 'activa' | 'finalizada';
  cupo_maximo?: number;
  dias_limite_partido?: number;
  fase?: 'inscripcion' | 'liguilla' | 'eliminatoria' | 'finalizada';
  club?: string;
  nivel?: string;
  regalo?: string;
  premio?: string;
  normas?: string;
}

export interface Inscripcion {
  id_inscripcion: number;
  id_jugador: number;
  id_temporada: number;
  fecha_inscripcion: string;
}

export interface Partido {
  id_partido: number;
  id_jugador_local: number;
  id_jugador_visitante: number;
  id_pista: number;
  id_temporada: number;
  fecha_hora: string;
  sets_local: number;
  sets_visitante: number;
  estado: 'programado' | 'jugado' | 'walkover';
}

export interface Clasificacion {
  id_clasificacion: number;
  id_jugador: number;
  id_temporada: number;
  puntos: number;
  partidos_jugados: number;
  partidos_ganados: number;
  partidos_perdidos: number;
}

export interface PartidoAbiertoJugador {
  id_partido_abierto_jugador: number;
  jugador: Jugador;
  fecha_union: string;
}

export interface PartidoAbierto {
  id_partido_abierto: number;
  creador: Jugador;
  fecha_hora: string;
  duracion_minutos: number;
  nivel_minimo: number;
  nivel_maximo: number;
  genero: 'todos' | 'hombres' | 'mujeres' | 'mixto';
  tipo: 'competitivo' | 'amistoso';
  plazas_totales: number;
  plazas_ocupadas: number;
  estado: 'abierto' | 'completo' | 'jugado' | 'cancelado';
  pista_nombre: string;
  pista_direccion: string;
  whatsapp_grupo?: string;
  jugadores?: PartidoAbiertoJugador[];
  sets_creador?: number;
  sets_rival?: number;
  resultado_propuesto_por?: Jugador;
  resultado_confirmado_por?: Jugador;
}
