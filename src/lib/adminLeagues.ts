import type { Inscripcion, Jugador, Partido, Temporada } from '../types';

export type LeagueStatus = 'inscripcion' | 'en_juego' | 'finalizada';

export interface LeagueMatch {
    id: string;
    round: number;
    localId: number;
    visitorId: number;
    idPista?: number;
    fechaHora?: string;
    setsLocal: number;
    setsVisitor: number;
    status: 'programado' | 'jugado';
}

export interface AdminLeague {
    id: string;
    name: string;
    club: string;
    level: string;
    size: number;
    startDate: string;
    endDate: string;
    gift: string;
    prize: string;
    rules: string;
    status: LeagueStatus;
    playerIds: number[];
    matches: LeagueMatch[];
}

export interface CompetitionPlayer {
    name: string;
    avatar: string;
    points: number;
    played: number;
    wins: number;
}

export interface CompetitionMatch {
    round: string;
    local: string;
    visitor: string;
    status: 'pendiente' | 'jugado' | 'propuesto';
    score?: string;
}

export interface Competition {
    id: string;
    title: string;
    category: string;
    club: string;
    zone: string;
    starts: string;
    registrationDeadline: string;
    duration: string;
    level: string;
    format: string;
    gender: string;
    capacity: number;
    players: CompetitionPlayer[];
    image: string;
    description: string;
    schedule: string;
    prize: string;
    welcomeGift: string;
    matches: CompetitionMatch[];
}

export const adminLeaguesStorageKey = 'oviedoTenis:adminLeagues';

const mojibakeMap: Record<string, string> = {
    '\u00C3\u00A1': 'á',
    '\u00C3\u00A9': 'é',
    '\u00C3\u00AD': 'í',
    '\u00C3\u00B3': 'ó',
    '\u00C3\u00BA': 'ú',
    '\u00C3\u00B1': 'ñ',
    '\u00C3\u00BC': 'ü',
    '\u00C3\u0081': 'Á',
    '\u00C3\u0089': 'É',
    '\u00C3\u008D': 'Í',
    '\u00C3\u0093': 'Ó',
    '\u00C3\u009A': 'Ú',
    '\u00C3\u0091': 'Ñ',
    '\u00C2\u00B7': '·',
    '\u00C2\u00BF': '¿',
    '\u00C2\u00A1': '¡',
};

function fixSpanishText(value: string) {
    return Object.entries(mojibakeMap).reduce(
        (text, [bad, good]) => text.split(bad).join(good),
        value,
    );
}

function normalizeLeague(league: AdminLeague): AdminLeague {
    return {
        ...league,
        name: fixSpanishText(league.name),
        club: fixSpanishText(league.club),
        level: fixSpanishText(league.level),
        gift: fixSpanishText(league.gift),
        prize: fixSpanishText(league.prize),
        rules: fixSpanishText(league.rules),
    };
}

export const defaultAdminLeagues: AdminLeague[] = [
    {
        id: 'ranking-oviedo-primavera',
        name: 'Ranking Absoluto Oviedo Primavera',
        club: 'Oviedo Club de Tenis',
        level: '0-7',
        size: 8,
        startDate: '2026-05-16',
        endDate: '2026-06-14',
        gift: 'Grip de bienvenida',
        prize: 'Trofeo para campeones de grupo',
        rules: 'Victoria 3 puntos. Al completar cupo se genera una liguilla todos contra todos.',
        status: 'inscripcion',
        playerIds: [],
        matches: [],
    },
    {
        id: 'liga-corredoria-mixta',
        name: 'Liga Mixta La Corredoria',
        club: 'Pista de Tenis La Corredoria',
        level: '1.5-4',
        size: 16,
        startDate: '2026-05-25',
        endDate: '2026-07-05',
        gift: 'Prioridad en próximas fases',
        prize: 'Final presencial entre líderes de grupo',
        rules: 'Todos contra todos por grupos. Ventana flexible de 7 días por jornada.',
        status: 'inscripcion',
        playerIds: [],
        matches: [],
    },
    {
        id: 'reto-cristo-iniciacion',
        name: 'Liguilla Iniciación El Cristo',
        club: 'Pista Tenis El Cristo',
        level: '0-2.5',
        size: 12,
        startDate: '2026-05-30',
        endDate: '2026-06-21',
        gift: 'Guía rápida de normas',
        prize: 'Clase grupal para finalistas',
        rules: 'Grupos pequeños para jugadores nuevos. Dos partidos mínimos por fase.',
        status: 'inscripcion',
        playerIds: [],
        matches: [],
    },
];

export function readAdminLeagues(): AdminLeague[] {
    const saved = window.localStorage.getItem(adminLeaguesStorageKey);
    if (!saved) return defaultAdminLeagues.map(normalizeLeague);

    try {
        const parsed = JSON.parse(saved) as AdminLeague[];
        if (!parsed.length) return defaultAdminLeagues.map(normalizeLeague);
        const savedIds = new Set(parsed.map((league) => league.id));
        const missingDefaults = defaultAdminLeagues.filter((league) => !savedIds.has(league.id));
        const normalized = [...parsed, ...missingDefaults].map(normalizeLeague);
        window.localStorage.setItem(adminLeaguesStorageKey, JSON.stringify(normalized));
        return normalized;
    } catch {
        return defaultAdminLeagues.map(normalizeLeague);
    }
}

export function writeAdminLeagues(leagues: AdminLeague[]) {
    window.localStorage.setItem(adminLeaguesStorageKey, JSON.stringify(leagues.map(normalizeLeague)));
}

export function generateRoundRobin(playerIds: number[]): LeagueMatch[] {
    const matches: LeagueMatch[] = [];
    let id = 1;

    for (let i = 0; i < playerIds.length; i += 1) {
        for (let j = i + 1; j < playerIds.length; j += 1) {
            matches.push({
                id: `match-${Date.now()}-${id}`,
                round: Math.ceil(id / Math.max(1, playerIds.length / 2)),
                localId: playerIds[i],
                visitorId: playerIds[j],
                setsLocal: 0,
                setsVisitor: 0,
                status: 'programado',
            });
            id += 1;
        }
    }

    return matches.sort(() => Math.random() - 0.5).map((match, index) => ({
        ...match,
        round: Math.ceil((index + 1) / Math.max(1, playerIds.length / 2)),
    }));
}

export function buildStandings(rawLeague: AdminLeague, players: Jugador[]) {
    const league = normalizeLeague(rawLeague);
    const rows = league.playerIds.map((id) => ({
        player: players.find((player) => player.id_jugador === id),
        points: 0,
        played: 0,
        wins: 0,
        losses: 0,
    })).filter((row): row is { player: Jugador; points: number; played: number; wins: number; losses: number } => Boolean(row.player));

    league.matches.filter((match) => match.status === 'jugado').forEach((match) => {
        const local = rows.find((row) => row.player.id_jugador === match.localId);
        const visitor = rows.find((row) => row.player.id_jugador === match.visitorId);
        if (!local || !visitor) return;

        local.played += 1;
        visitor.played += 1;

        if (match.setsLocal > match.setsVisitor) {
            local.points += 3;
            local.wins += 1;
            visitor.losses += 1;
        } else if (match.setsVisitor > match.setsLocal) {
            visitor.points += 3;
            visitor.wins += 1;
            local.losses += 1;
        } else {
            local.points += 1;
            visitor.points += 1;
        }
    });

    return rows.sort((a, b) => b.points - a.points || b.wins - a.wins || a.losses - b.losses);
}

export function toPlayerCompetitions(leagues: AdminLeague[], players: Jugador[]): Competition[] {
    return leagues.map((rawLeague, index) => {
        const league = normalizeLeague(rawLeague);
        const standings = buildStandings(league, players);
        const leaguePlayers = standings.map((row) => ({
            name: `${row.player.nombre} ${row.player.apellidos}`,
            avatar: `${row.player.nombre[0] || ''}${row.player.apellidos[0] || ''}`,
            points: row.points,
            played: row.played,
            wins: row.wins,
        }));

        return {
            id: league.id,
            title: league.name,
            category: league.status === 'inscripcion' ? 'Inscripción abierta' : league.status === 'en_juego' ? 'En juego' : 'Finalizada',
            club: league.club,
            zone: league.club,
            starts: formatDate(league.startDate),
            registrationDeadline: `${formatDate(league.startDate)} · 21:00`,
            duration: durationLabel(league.startDate, league.endDate),
            level: league.level,
            format: `Cupo ${league.size} · todos contra todos`,
            gender: 'Abierto',
            capacity: league.size,
            players: leaguePlayers,
            image: ['/images/oviedo-club.jpg', '/images/feature-courts.jpg', '/images/hero-match.jpg'][index % 3],
            description: league.rules,
            schedule: 'Partidos acordados entre jugadores dentro de cada jornada',
            prize: league.prize || 'Sin premio configurado',
            welcomeGift: league.gift || 'Sin regalo configurado',
            matches: league.matches.map((match) => ({
                round: `Jornada ${match.round}`,
                local: playerName(match.localId, players),
                visitor: playerName(match.visitorId, players),
                status: match.status === 'jugado' ? 'jugado' : 'pendiente',
                score: match.status === 'jugado' ? `${match.setsLocal}-${match.setsVisitor}` : undefined,
            })),
        };
    });
}

export function temporadaToLeague(temporada: Temporada, inscripciones: Inscripcion[], partidos: Partido[]): AdminLeague {
    const playerIds = inscripciones.map((inscripcion) => inscripcion.id_jugador);
    return {
        id: `temporada-${temporada.id_temporada}`,
        name: fixSpanishText(temporada.nombre),
        club: fixSpanishText(temporada.club || 'OviedoTenis'),
        level: fixSpanishText(temporada.nivel || '0-7'),
        size: temporada.cupo_maximo || 16,
        startDate: temporada.fecha_inicio,
        endDate: temporada.fecha_fin,
        gift: fixSpanishText(temporada.regalo || ''),
        prize: fixSpanishText(temporada.premio || ''),
        rules: fixSpanishText(temporada.normas || 'Victoria 3 puntos. La clasificación se recalcula automáticamente al guardar resultados.'),
        status: temporada.estado === 'finalizada' ? 'finalizada' : temporada.fase === 'inscripcion' ? 'inscripcion' : 'en_juego',
        playerIds,
        matches: partidos.map((partido, index) => ({
            id: `partido-${partido.id_partido}`,
            round: Math.ceil((index + 1) / Math.max(1, playerIds.length / 2)),
            localId: partido.id_jugador_local,
            visitorId: partido.id_jugador_visitante,
            idPista: partido.id_pista,
            fechaHora: partido.fecha_hora,
            setsLocal: partido.sets_local,
            setsVisitor: partido.sets_visitante,
            status: partido.estado === 'programado' ? 'programado' : 'jugado',
        })),
    };
}

export function backendSeasonIdFromLeague(leagueId: string) {
    if (!leagueId.startsWith('temporada-')) return null;
    const id = Number(leagueId.replace('temporada-', ''));
    return Number.isFinite(id) ? id : null;
}

function playerName(id: number, players: Jugador[]) {
    const player = players.find((item) => item.id_jugador === id);
    return player ? `${player.nombre} ${player.apellidos}` : 'Jugador';
}

function formatDate(value: string) {
    if (!value) return 'fecha por definir';
    return new Date(value).toLocaleDateString('es-ES', { weekday: 'long', day: '2-digit', month: 'long' });
}

function durationLabel(start: string, end: string) {
    if (!start || !end) return 'duración por definir';
    const days = Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000));
    return `${Math.max(1, Math.ceil(days / 7))} semanas`;
}
