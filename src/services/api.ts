import type { Clasificacion, Inscripcion, Jugador, Partido, PartidoAbierto, PartidoAbiertoJugador, Pista, Temporada } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

interface BackendJugador {
    idJugador: number;
    nombre: string;
    apellidos: string;
    email: string;
    telefono: string;
    nivel: Jugador['nivel'];
    fechaRegistro: string;
    genero?: Jugador['genero'];
    fotoPerfil?: string;
    manoDominante?: string;
    disponibilidad?: string;
    preferenciasPista?: string;
    notificaciones?: boolean;
}



interface BackendPista {
    idPista: number;
    nombre: string;
    superficie: Pista['superficie'];
    interior: boolean;
    disponible: boolean;
}

interface BackendTemporada {
    idTemporada: number;
    nombre: string;
    fechaInicio: string;
    fechaFin: string;
    estado: Temporada['estado'];
    cupoMaximo?: number;
    diasLimitePartido?: number;
    fase?: Temporada['fase'];
    club?: string;
    nivel?: string;
    regalo?: string;
    premio?: string;
    normas?: string;
}

interface BackendInscripcion {
    idInscripcion: number;
    jugador: BackendJugador;
    temporada: BackendTemporada;
    fechaInscripcion: string;
}

interface BackendPartido {
    idPartido: number;
    jugadorLocal: BackendJugador;
    jugadorVisitante: BackendJugador;
    pista: BackendPista;
    temporada: BackendTemporada;
    fechaHora: string;
    setsLocal: number;
    setsVisitante: number;
    estado: Partido['estado'];
}

interface BackendClasificacion {
    idClasificacion: number;
    jugador: BackendJugador;
    temporada: BackendTemporada;
    puntos: number;
    partidosJugados: number;
    partidosGanados: number;
    partidosPerdidos: number;
}

interface BackendPartidoAbiertoJugador {
    idPartidoAbiertoJugador: number;
    jugador: BackendJugador;
    fechaUnion: string;
}

interface BackendPartidoAbierto {
    idPartidoAbierto: number;
    creador: BackendJugador;
    fechaHora: string;
    duracionMinutos: number;
    nivelMinimo: number;
    nivelMaximo: number;
    genero: PartidoAbierto['genero'];
    tipo: PartidoAbierto['tipo'];
    plazasTotales: number;
    plazasOcupadas: number;
    estado: PartidoAbierto['estado'];
    pistaNombre: string;
    pistaDireccion: string;
    whatsappContacto?: string;
    jugadores?: BackendPartidoAbiertoJugador[];
    setsCreador?: number;
    setsRival?: number;
    resultadoPropuestoPor?: BackendJugador;
    resultadoConfirmadoPor?: BackendJugador;
}

export interface ClasificacionRow {
    id_jugador: number;
    nombre: string;
    nivel: Jugador['nivel'];
    puntos: number;
    partidos_jugados: number;
    partidos_ganados: number;
    partidos_perdidos: number;
    winRate: number;
}

async function getJson<T>(path: string): Promise<T> {
    const response = await safeFetch(path);

    if (!response.ok) {
        const message = await readError(response);
        throw new Error(message || translateStatusError(response.status));
    }

    return response.json() as Promise<T>;
}

async function sendJson(path: string, method: 'POST' | 'PUT' | 'PATCH', body?: unknown): Promise<void> {
    const response = await safeFetch(path, {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        const message = await readError(response);
        throw new Error(message || `Error API ${response.status} en ${path}`);
    }
}

export interface AuthResult {
    role: 'player' | 'admin';
    jugador?: Jugador;
}

async function sendJsonAndRead<T>(path: string, method: 'POST' | 'PUT' | 'PATCH', body?: unknown): Promise<T> {
    const response = await safeFetch(path, {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        const message = await readError(response);
        throw new Error(message || `Error API ${response.status} en ${path}`);
    }

    return response.json() as Promise<T>;
}

async function patchNoBody(path: string): Promise<void> {
    const response = await safeFetch(path, { method: 'PATCH' });

    if (!response.ok) {
        const message = await readError(response);
        throw new Error(message || `Error API ${response.status} en ${path}`);
    }
}

async function deleteRequest(path: string): Promise<void> {
    const response = await safeFetch(path, { method: 'DELETE' });

    if (!response.ok) {
        const message = await readError(response);
        throw new Error(message || `Error API ${response.status} en ${path}`);
    }
}

async function readError(response: Response): Promise<string> {
    const text = await response.text();
    if (!text) return translateStatusError(response.status);

    try {
        const parsed = JSON.parse(text) as { message?: string; error?: string; status?: number };
        return translateApiError(parsed.message || parsed.error || text, response.status || parsed.status);
    } catch {
        return translateApiError(text, response.status);
    }
}

async function safeFetch(path: string, init?: RequestInit): Promise<Response> {
    try {
        return await fetch(API_BASE_URL + path, init);
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisa que el backend esté encendido e inténtalo de nuevo.');
    }
}

function translateStatusError(status: number): string {
    if (status === 401 || status === 403) {
        return 'No tienes permisos para hacer esta acción. Inicia sesión con la cuenta correcta.';
    }
    if (status === 404) {
        return 'No encontramos ese recurso. Puede que se haya eliminado o que ya no este disponible.';
    }
    if (status === 409) {
        return 'No se pudo completar porque hay un conflicto con datos ya guardados.';
    }
    if (status >= 500) {
        return 'El servidor ha tenido un problema. Espera unos segundos y vuelve a intentarlo.';
    }
    return 'No se pudo completar la acción. Revisa los datos e inténtalo de nuevo.';
}

function translateApiError(message: string, status = 0): string {
    const normalized = message.toLowerCase();

    if (status === 401 || status === 403 || normalized.includes('no autorizado') || normalized.includes('acceso de administrador')) {
        return 'No tienes permisos para hacer esta acción. Inicia sesión con la cuenta correcta.';
    }

    if (normalized.includes('token') && (normalized.includes('caduc') || normalized.includes('expir'))) {
        return 'Tu sesión ha caducado. Cierra sesión y vuelve a entrar.';
    }

    if (normalized.includes('credenciales') || normalized.includes('bad credentials') || normalized.includes('contraseña') || normalized.includes('contrasena') || normalized.includes('contrase') || normalized.includes('password')) {
        return 'Email o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.';
    }

    if (normalized.includes('ya existe') || normalized.includes('already registered') || normalized.includes('duplicate') || normalized.includes('unique') || normalized.includes('email ya')) {
        return 'Ese email ya está registrado. Prueba a iniciar sesión o usa otro correo.';
    }

    if (normalized.includes('cupo') || normalized.includes('lleno') || normalized.includes('plazas') || normalized.includes('completo')) {
        return 'El cupo está completo. Busca otra liguilla o partido disponible.';
    }

    if (normalized.includes('no encontrado') || normalized.includes('not found')) {
        return 'No encontramos ese recurso. Puede que se haya eliminado o que ya no este disponible.';
    }

    if (message.includes("Required request parameter 'idJugador'")) {
        return 'No se pudo identificar el jugador. Cierra el detalle del partido y vuelve a intentarlo.';
    }

    if (normalized.includes('not present') || normalized.includes('required') || normalized.includes('null')) {
        return 'Faltan datos para completar la operación. Revisa el formulario e inténtalo de nuevo.';
    }

    if (normalized.includes('failed to fetch') || normalized.includes('networkerror')) {
        return 'No se pudo conectar con el servidor. Revisa que el backend esté encendido e inténtalo de nuevo.';
    }

    return message || translateStatusError(status);
}

export function humanizeError(error: unknown, fallback = 'No se pudo completar la acción. Inténtalo de nuevo.'): string {
    if (error instanceof Error) {
        return translateApiError(error.message) || fallback;
    }
    if (typeof error === 'string') {
        return translateApiError(error) || fallback;
    }
    return fallback;
}

function mapJugador(j: BackendJugador): Jugador {
    return {
        id_jugador: j.idJugador,
        nombre: j.nombre,
        apellidos: j.apellidos,
        email: j.email,
        telefono: j.telefono,
        nivel: j.nivel,
        fecha_registro: j.fechaRegistro,
        genero: j.genero,
        foto_perfil: j.fotoPerfil,
        mano_dominante: j.manoDominante,
        disponibilidad: j.disponibilidad,
        preferencias_pista: j.preferenciasPista,
        notificaciones: j.notificaciones,
    };
}



function mapPartidoAbiertoJugador(item: BackendPartidoAbiertoJugador): PartidoAbiertoJugador {
    return {
        id_partido_abierto_jugador: item.idPartidoAbiertoJugador,
        jugador: mapJugador(item.jugador),
        fecha_union: item.fechaUnion,
    };
}

function mapPartidoAbierto(p: BackendPartidoAbierto): PartidoAbierto {
    return {
        id_partido_abierto: p.idPartidoAbierto,
        creador: mapJugador(p.creador),
        fecha_hora: p.fechaHora,
        duracion_minutos: p.duracionMinutos,
        nivel_minimo: p.nivelMinimo,
        nivel_maximo: p.nivelMaximo,
        genero: p.genero,
        tipo: p.tipo,
        plazas_totales: p.plazasTotales,
        plazas_ocupadas: p.plazasOcupadas,
        estado: p.estado,
        pista_nombre: p.pistaNombre,
        pista_direccion: p.pistaDireccion,
        whatsapp_grupo: p.whatsappContacto || undefined,
        jugadores: p.jugadores?.map(mapPartidoAbiertoJugador) || [],
        sets_creador: p.setsCreador,
        sets_rival: p.setsRival,
        resultado_propuesto_por: p.resultadoPropuestoPor ? mapJugador(p.resultadoPropuestoPor) : undefined,
        resultado_confirmado_por: p.resultadoConfirmadoPor ? mapJugador(p.resultadoConfirmadoPor) : undefined,
    };
}

function mapPista(p: BackendPista): Pista {
    return {
        id_pista: p.idPista,
        nombre: p.nombre,
        superficie: p.superficie,
        interior: p.interior,
        disponible: p.disponible,
    };
}

function mapTemporada(t: BackendTemporada): Temporada {
    return {
        id_temporada: t.idTemporada,
        nombre: t.nombre,
        fecha_inicio: t.fechaInicio,
        fecha_fin: t.fechaFin,
        estado: t.estado,
        cupo_maximo: t.cupoMaximo,
        dias_limite_partido: t.diasLimitePartido,
        fase: t.fase,
        club: t.club,
        nivel: t.nivel,
        regalo: t.regalo,
        premio: t.premio,
        normas: t.normas,
    };
}

function mapInscripcion(i: BackendInscripcion): Inscripcion {
    return {
        id_inscripcion: i.idInscripcion,
        id_jugador: i.jugador.idJugador,
        id_temporada: i.temporada.idTemporada,
        fecha_inscripcion: i.fechaInscripcion,
    };
}

function mapPartido(p: BackendPartido): Partido {
    return {
        id_partido: p.idPartido,
        id_jugador_local: p.jugadorLocal.idJugador,
        id_jugador_visitante: p.jugadorVisitante.idJugador,
        id_pista: p.pista.idPista,
        id_temporada: p.temporada.idTemporada,
        fecha_hora: p.fechaHora,
        sets_local: p.setsLocal,
        sets_visitante: p.setsVisitante,
        estado: p.estado,
    };
}

function mapClasificacion(c: BackendClasificacion): ClasificacionRow {
    const winRate = c.partidosJugados > 0
        ? Math.round((c.partidosGanados / c.partidosJugados) * 100)
        : 0;

    return {
        id_jugador: c.jugador.idJugador,
        nombre: `${c.jugador.nombre} ${c.jugador.apellidos}`,
        nivel: c.jugador.nivel,
        puntos: c.puntos,
        partidos_jugados: c.partidosJugados,
        partidos_ganados: c.partidosGanados,
        partidos_perdidos: c.partidosPerdidos,
        winRate,
    };
}

export const statsService = {
    async checkHealth(): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            return response.ok;
        } catch {
            return false;
        }
    },
};

export const authService = {
    async login(role: 'player' | 'admin', email: string, password: string): Promise<AuthResult> {
        const data = await sendJsonAndRead<{ role: 'player' | 'admin'; jugador?: BackendJugador }>('/auth/login', 'POST', {
            role,
            email,
            password,
        });

        return {
            role: data.role,
            jugador: data.jugador ? mapJugador(data.jugador) : undefined,
        };
    },
};

export const crmService = {
    async getJugadores(): Promise<Jugador[]> {
        const data = await getJson<BackendJugador[]>('/jugadores');
        return data.map(mapJugador);
    },

    async createJugador(jugador: Omit<Jugador, 'id_jugador' | 'fecha_registro'> & { password?: string }): Promise<Jugador> {
        const data = await sendJsonAndRead<BackendJugador>('/jugadores', 'POST', {
            nombre: jugador.nombre,
            apellidos: jugador.apellidos,
            email: jugador.email,
            telefono: jugador.telefono,
            nivel: jugador.nivel,
            genero: jugador.genero || 'no_especificado',
            fotoPerfil: jugador.foto_perfil,
            manoDominante: jugador.mano_dominante,
            disponibilidad: jugador.disponibilidad,
            preferenciasPista: jugador.preferencias_pista,
            notificaciones: jugador.notificaciones ?? true,
            passwordHash: jugador.password,
        });
        return mapJugador(data);
    },

    async updateJugador(idJugador: number, jugador: Omit<Jugador, 'id_jugador' | 'fecha_registro'> & { password?: string }): Promise<Jugador> {
        const data = await sendJsonAndRead<BackendJugador>(`/jugadores/${idJugador}`, 'PUT', {
            nombre: jugador.nombre,
            apellidos: jugador.apellidos,
            email: jugador.email,
            telefono: jugador.telefono,
            nivel: jugador.nivel,
            genero: jugador.genero || 'no_especificado',
            fotoPerfil: jugador.foto_perfil,
            manoDominante: jugador.mano_dominante,
            disponibilidad: jugador.disponibilidad,
            preferenciasPista: jugador.preferencias_pista,
            notificaciones: jugador.notificaciones ?? true,
            passwordHash: jugador.password || undefined,
        });
        return mapJugador(data);
    },

    async deleteJugador(idJugador: number): Promise<void> {
        await deleteRequest(`/jugadores/${idJugador}`);
    },

    async getPistas(): Promise<Pista[]> {
        const data = await getJson<BackendPista[]>('/pistas');
        return data.map(mapPista);
    },

    async createPista(pista: Omit<Pista, 'id_pista'>): Promise<void> {
        await sendJson('/pistas', 'POST', {
            nombre: pista.nombre,
            superficie: pista.superficie,
            interior: pista.interior,
            disponible: pista.disponible,
        });
    },

    async updatePista(idPista: number, pista: Omit<Pista, 'id_pista'>): Promise<void> {
        await sendJson(`/pistas/${idPista}`, 'PUT', {
            nombre: pista.nombre,
            superficie: pista.superficie,
            interior: pista.interior,
            disponible: pista.disponible,
        });
    },

    async deletePista(idPista: number): Promise<void> {
        await deleteRequest(`/pistas/${idPista}`);
    },

    async updatePistaDisponibilidad(idPista: number, disponible: boolean): Promise<void> {
        await patchNoBody(`/pistas/${idPista}/disponibilidad?disponible=${disponible}`);
    },

    async getTemporadas(): Promise<Temporada[]> {
        const data = await getJson<BackendTemporada[]>('/temporadas');
        return data.map(mapTemporada);
    },

    async createTemporada(temporada: Omit<Temporada, 'id_temporada'>): Promise<Temporada> {
        const data = await sendJsonAndRead<BackendTemporada>('/temporadas', 'POST', {
            nombre: temporada.nombre,
            fechaInicio: temporada.fecha_inicio,
            fechaFin: temporada.fecha_fin,
            estado: temporada.estado,
            cupoMaximo: temporada.cupo_maximo || 16,
            diasLimitePartido: temporada.dias_limite_partido || 7,
            fase: temporada.fase || 'inscripcion',
            club: temporada.club,
            nivel: temporada.nivel,
            regalo: temporada.regalo,
            premio: temporada.premio,
            normas: temporada.normas,
        });
        return mapTemporada(data);
    },

    async updateTemporada(idTemporada: number, temporada: Omit<Temporada, 'id_temporada'>): Promise<Temporada> {
        const data = await sendJsonAndRead<BackendTemporada>(`/temporadas/${idTemporada}`, 'PUT', {
            nombre: temporada.nombre,
            fechaInicio: temporada.fecha_inicio,
            fechaFin: temporada.fecha_fin,
            estado: temporada.estado,
            cupoMaximo: temporada.cupo_maximo || 16,
            diasLimitePartido: temporada.dias_limite_partido || 7,
            fase: temporada.fase || 'inscripcion',
            club: temporada.club,
            nivel: temporada.nivel,
            regalo: temporada.regalo,
            premio: temporada.premio,
            normas: temporada.normas,
        });
        return mapTemporada(data);
    },

    async deleteTemporada(idTemporada: number): Promise<void> {
        await deleteRequest(`/temporadas/${idTemporada}`);
    },

    async generarCruces(idTemporada: number, forzar = false): Promise<Partido[]> {
        const data = await sendJsonAndRead<BackendPartido[]>(`/partidos/temporada/${idTemporada}/generar-cruces?forzar=${forzar}`, 'POST');
        return data.map(mapPartido);
    },

    async finalizarTemporada(idTemporada: number): Promise<void> {
        await patchNoBody(`/temporadas/${idTemporada}/finalizar`);
    },

    async getInscripcionesByTemporada(idTemporada: number): Promise<Inscripcion[]> {
        const data = await getJson<BackendInscripcion[]>(`/inscripciones/temporada/${idTemporada}`);
        return data.map(mapInscripcion);
    },

    async createInscripcion(idJugador: number, idTemporada: number): Promise<void> {
        await sendJson('/inscripciones', 'POST', {
            idJugador,
            idTemporada,
        });
    },

    async deleteInscripcion(idInscripcion: number): Promise<void> {
        await deleteRequest(`/inscripciones/${idInscripcion}`);
    },

    async getPartidosByTemporada(idTemporada: number): Promise<Partido[]> {
        const data = await getJson<BackendPartido[]>(`/partidos/temporada/${idTemporada}`);
        return data.map(mapPartido);
    },

    async createPartido(partido: Omit<Partido, 'id_partido' | 'sets_local' | 'sets_visitante' | 'estado'>): Promise<void> {
        await sendJson('/partidos', 'POST', {
            idJugadorLocal: partido.id_jugador_local,
            idJugadorVisitante: partido.id_jugador_visitante,
            idPista: partido.id_pista,
            idTemporada: partido.id_temporada,
            fechaHora: partido.fecha_hora,
        });
    },

    async registrarResultado(idPartido: number, setsLocal: number, setsVisitante: number, estado: Partido['estado']): Promise<void> {
        await sendJson(`/partidos/${idPartido}/resultado`, 'PATCH', {
            setsLocal,
            setsVisitante,
            estado,
        });
    },

    async getProximosPartidos(): Promise<Partido[]> {
        const data = await getJson<BackendPartido[]>('/partidos/proximos');
        return data.map(mapPartido);
    },

    async getClasificacion(idTemporada: number): Promise<ClasificacionRow[]> {
        const data = await getJson<BackendClasificacion[]>(`/clasificacion/${idTemporada}`);
        return data.map(mapClasificacion);
    },

};

export const partidoAbiertoService = {
    async getPartidosAbiertos(): Promise<PartidoAbierto[]> {
        const data = await getJson<BackendPartidoAbierto[]>('/partidos-abiertos');
        return data.map(mapPartidoAbierto);
    },

    async updatePartidoAgenda(idPartido: number, idPista: number, fechaHora: string): Promise<Partido> {
        const data = await sendJsonAndRead<BackendPartido>(`/partidos/${idPartido}/admin/agenda`, 'PUT', {
            idPista,
            fechaHora,
        });
        return mapPartido(data);
    },

    async getTodos(): Promise<PartidoAbierto[]> {
        const data = await getJson<BackendPartidoAbierto[]>('/partidos-abiertos/todos');
        return data.map(mapPartidoAbierto);
    },

    async getPorJugador(idJugador: number): Promise<PartidoAbierto[]> {
        const data = await getJson<BackendPartidoAbierto[]>(`/partidos-abiertos/jugador/${idJugador}`);
        return data.map(mapPartidoAbierto);
    },

    async getDetalle(idPartidoAbierto: number): Promise<PartidoAbierto> {
        const data = await getJson<BackendPartidoAbierto>(`/partidos-abiertos/${idPartidoAbierto}`);
        return mapPartidoAbierto(data);
    },

    async crearPartidoAbierto(input: {
        idCreador: number;
        fechaHora: string;
        duracionMinutos: number;
        nivelMinimo: number;
        nivelMaximo: number;
        genero: PartidoAbierto['genero'];
        tipo: PartidoAbierto['tipo'];
        plazasTotales: number;
        pistaNombre: string;
        pistaDireccion: string;
        whatsappGrupo?: string;
    }): Promise<void> {
        await sendJson('/partidos-abiertos', 'POST', {
            idCreador: input.idCreador,
            fechaHora: input.fechaHora,
            duracionMinutos: input.duracionMinutos,
            nivelMinimo: input.nivelMinimo,
            nivelMaximo: input.nivelMaximo,
            genero: input.genero,
            tipo: input.tipo,
            plazasTotales: input.plazasTotales,
            pistaNombre: input.pistaNombre,
            pistaDireccion: input.pistaDireccion,
            whatsappContacto: input.whatsappGrupo || undefined,
        });
    },

    async adminActualizar(idPartidoAbierto: number, input: {
        idCreador: number;
        fechaHora: string;
        duracionMinutos: number;
        nivelMinimo: number;
        nivelMaximo: number;
        genero: PartidoAbierto['genero'];
        tipo: PartidoAbierto['tipo'];
        plazasTotales: number;
        pistaNombre: string;
        pistaDireccion: string;
        whatsappGrupo?: string;
    }): Promise<PartidoAbierto> {
        const data = await sendJsonAndRead<BackendPartidoAbierto>(`/partidos-abiertos/${idPartidoAbierto}/admin`, 'PUT', {
            idCreador: input.idCreador,
            fechaHora: input.fechaHora,
            duracionMinutos: input.duracionMinutos,
            nivelMinimo: input.nivelMinimo,
            nivelMaximo: input.nivelMaximo,
            genero: input.genero,
            tipo: input.tipo,
            plazasTotales: input.plazasTotales,
            pistaNombre: input.pistaNombre,
            pistaDireccion: input.pistaDireccion,
            whatsappContacto: input.whatsappGrupo || undefined,
        });
        return mapPartidoAbierto(data);
    },

    async unirse(idPartidoAbierto: number, idJugador: number): Promise<void> {
        await sendJson(`/partidos-abiertos/${idPartidoAbierto}/unirse`, 'POST', { idJugador });
    },

    async abandonar(idPartidoAbierto: number, idJugador: number): Promise<void> {
        await sendJson(`/partidos-abiertos/${idPartidoAbierto}/abandonar`, 'POST', { idJugador });
    },

    async cancelar(idPartidoAbierto: number, idJugador: number): Promise<void> {
        await patchNoBody(`/partidos-abiertos/${idPartidoAbierto}/cancelar?idJugador=${idJugador}`);
    },

    async adminCancelar(idPartidoAbierto: number): Promise<void> {
        await patchNoBody(`/partidos-abiertos/${idPartidoAbierto}/admin/cancelar`);
    },

    async adminEliminar(idPartidoAbierto: number): Promise<void> {
        await deleteRequest(`/partidos-abiertos/${idPartidoAbierto}/admin`);
    },

    async marcarJugado(idPartidoAbierto: number, idJugador: number, setsCreador: number, setsRival: number): Promise<void> {
        await sendJson(`/partidos-abiertos/${idPartidoAbierto}/jugado?idJugador=${idJugador}`, 'PATCH', {
            idJugador,
            setsCreador,
            setsRival,
        });
    },
};


export type { Clasificacion };
