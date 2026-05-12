import { Jugador, Pista } from '../types';

export const INITIAL_JUGADORES: Jugador[] = [];

export const INITIAL_PISTAS: Pista[] = [
  { id_pista: 1, nombre: 'Oviedo Club de Tenis', superficie: 'tierra', interior: false, disponible: true },
  { id_pista: 2, nombre: 'Parque del Oeste', superficie: 'dura', interior: false, disponible: true },
  { id_pista: 3, nombre: 'Pista Tenis Centro Asturiano', superficie: 'dura', interior: false, disponible: true },
  { id_pista: 4, nombre: 'Pista Tenis El Cristo', superficie: 'dura', interior: false, disponible: true },
  { id_pista: 5, nombre: 'Pista Tenis San Lazaro', superficie: 'dura', interior: false, disponible: true },
  { id_pista: 6, nombre: 'Pista de Tenis La Corredoria', superficie: 'dura', interior: false, disponible: true }
];
