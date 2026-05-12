import type { Pista } from '../types';

export const managedCourtNames = [
    'Oviedo Club de Tenis',
    'Parque del Oeste',
    'Pista Tenis Centro Asturiano',
    'Pista Tenis El Cristo',
    'Pista Tenis San Lazaro',
    'Pista de Tenis La Corredoria',
];

export const fallbackManagedCourts: Array<Pick<Pista, 'id_pista' | 'nombre'> & { zona: string }> = [
    { id_pista: -1, nombre: 'Oviedo Club de Tenis', zona: 'Parque de Invierno' },
    { id_pista: -2, nombre: 'Parque del Oeste', zona: 'La Eria' },
    { id_pista: -3, nombre: 'Pista Tenis Centro Asturiano', zona: 'Centro Asturiano' },
    { id_pista: -4, nombre: 'Pista Tenis El Cristo', zona: 'El Cristo' },
    { id_pista: -5, nombre: 'Pista Tenis San Lazaro', zona: 'San Lazaro' },
    { id_pista: -6, nombre: 'Pista de Tenis La Corredoria', zona: 'La Corredoria' },
];

export function isManagedCourtName(name: string) {
    return managedCourtNames.some((courtName) => courtName.toLowerCase() === name.toLowerCase());
}

export function onlyManagedCourts<T extends { nombre: string }>(courts: T[]) {
    return courts.filter((court) => isManagedCourtName(court.nombre));
}
