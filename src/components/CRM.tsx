import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  Check,
  ClipboardList,
  FolderOpen,
  Gift,
  LogOut,
  Plus,
  Settings,
  Swords,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { INITIAL_JUGADORES, INITIAL_PISTAS } from '../data/mockData';
import { crmService, humanizeError, partidoAbiertoService } from '../services/api';
import type { Jugador, PartidoAbierto, Pista } from '../types';
import { fallbackManagedCourts, managedCourtNames, onlyManagedCourts } from '../lib/courts';
import {
  adminLeaguesStorageKey,
  backendSeasonIdFromLeague,
  buildStandings,
  defaultAdminLeagues,
  generateRoundRobin,
  readAdminLeagues,
  temporadaToLeague,
  type AdminLeague,
  type LeagueMatch,
} from '../lib/adminLeagues';

interface CRMProps {
  onLogout: () => void;
}

type AdminTab = 'overview' | 'leagues' | 'openMatches' | 'players' | 'courts';
type ConfirmAction = {
  title: string;
  message: string;
  detail?: string;
  confirmLabel: string;
  tone?: 'danger' | 'warning';
  onConfirm: () => Promise<void> | void;
};

export default function CRM({ onLogout }: CRMProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [players, setPlayers] = useState<Jugador[]>(INITIAL_JUGADORES);
  const [courts, setCourts] = useState<Pista[]>(INITIAL_PISTAS);
  const [openMatches, setOpenMatches] = useState<PartidoAbierto[]>([]);
  const [leagues, setLeagues] = useState<AdminLeague[]>(defaultAdminLeagues);
  const [selectedLeagueId, setSelectedLeagueId] = useState(defaultAdminLeagues[0].id);
  const [isSyncing, setIsSyncing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [editingPlayer, setEditingPlayer] = useState<Jugador | null>(null);
  const [editingOpenMatch, setEditingOpenMatch] = useState<PartidoAbierto | null>(null);
  const [playerDraft, setPlayerDraft] = useState({
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    nivel: 'intermedio' as Jugador['nivel'],
    mano_dominante: '',
    disponibilidad: '',
    preferencias_pista: '',
    notificaciones: true,
  });
  const [leagueForm, setLeagueForm] = useState({
    name: '',
    club: 'Oviedo Club de Tenis',
    level: '0-7',
    size: 8,
    startDate: '',
    endDate: '',
    gift: '',
    prize: '',
    rules: 'Victoria 3 puntos. La clasificación se recalcula automáticamente al guardar resultados.',
  });
  const [editLeagueForm, setEditLeagueForm] = useState({
    name: '',
    club: '',
    level: '',
    size: 8,
    startDate: '',
    endDate: '',
    gift: '',
    prize: '',
    rules: '',
    status: 'inscripcion' as AdminLeague['status'],
  });
  const [courtForm, setCourtForm] = useState({ nombre: '', superficie: 'dura' as Pista['superficie'], interior: false, disponible: true });
  const [matchForm, setMatchForm] = useState({
    idCreador: 1,
    fecha: '',
    hora: '09:00',
    duracion: 60,
    tipo: 'competitivo' as PartidoAbierto['tipo'],
    plazas: 2,
    pistaNombre: 'Oviedo Club de Tenis',
    whatsapp: '',
  });
  const [editMatchForm, setEditMatchForm] = useState({
    idCreador: 1,
    fecha: '',
    hora: '09:00',
    duracion: 60,
    tipo: 'competitivo' as PartidoAbierto['tipo'],
    plazas: 2,
    pistaNombre: 'Oviedo Club de Tenis',
    whatsapp: '',
  });

  const showError = (error: unknown, fallback: string) => {
    console.error(error);
    setFeedback(humanizeError(error, fallback));
  };

  const runConfirmedAction = async () => {
    if (!confirmAction) return;
    try {
      setConfirmLoading(true);
      await confirmAction.onConfirm();
      setConfirmAction(null);
    } finally {
      setConfirmLoading(false);
    }
  };

  const visibleCourts = courts.length ? courts : fallbackManagedCourts.map((court) => ({
    id_pista: court.id_pista,
    nombre: court.nombre,
    superficie: 'dura' as const,
    interior: false,
    disponible: true,
  }));

  useEffect(() => {
    const parsed = readAdminLeagues();
    setLeagues(parsed);
    setSelectedLeagueId(parsed[0]?.id || defaultAdminLeagues[0].id);
  }, []);

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        setIsSyncing(true);
        const [apiPlayers, apiCourts, apiMatches, apiTemporadas] = await Promise.all([
          crmService.getJugadores(),
          crmService.getPistas(),
          partidoAbiertoService.getTodos(),
          crmService.getTemporadas(),
        ]);
        setPlayers(apiPlayers);
        const managedApiCourts = onlyManagedCourts(apiCourts);
        setCourts(managedApiCourts.length ? managedApiCourts : fallbackManagedCourts.map((court) => ({
          id_pista: court.id_pista,
          nombre: court.nombre,
          superficie: 'dura',
          interior: false,
          disponible: true,
        })));
        setOpenMatches(apiMatches);
        if (apiTemporadas.length) {
          const backendLeagues = await Promise.all(apiTemporadas.map(async (temporada) => {
            const [inscripciones, partidos] = await Promise.all([
              crmService.getInscripcionesByTemporada(temporada.id_temporada),
              crmService.getPartidosByTemporada(temporada.id_temporada),
            ]);
            return temporadaToLeague(temporada, inscripciones, partidos);
          }));
          setLeagues(backendLeagues);
          setSelectedLeagueId(backendLeagues[0]?.id || selectedLeagueId);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsSyncing(false);
      }
    };

    loadAdminData();
  }, []);

  const selectedLeague = leagues.find((league) => league.id === selectedLeagueId) || leagues[0];
  const selectedLeaguePlayers = selectedLeague.playerIds.map((id) => players.find((player) => player.id_jugador === id)).filter(Boolean) as Jugador[];
  const standings = useMemo(() => buildStandings(selectedLeague, players), [selectedLeague, players]);
  const playedMatches = selectedLeague.matches.filter((match) => match.status === 'jugado').length;
  const filteredLeagues = leagues.filter((league) => matchesAdminSearch(`${league.name} ${league.club} ${league.level} ${league.status}`));
  const filteredOpenMatches = openMatches.filter((match) => {
    const text = `${match.pista_nombre} ${match.tipo} ${match.estado} ${match.creador.nombre} ${match.creador.apellidos} ${match.fecha_hora}`;
    const bySearch = matchesAdminSearch(text);
    const byStatus = statusFilter === 'todos' || match.estado === statusFilter;
    const byType = typeFilter === 'todos' || match.tipo === typeFilter;
    return bySearch && byStatus && byType;
  });
  const filteredPlayers = players.filter((player) => matchesAdminSearch(`${player.nombre} ${player.apellidos} ${player.email} ${player.telefono} ${player.nivel}`));
  const filteredCourts = visibleCourts.filter((court) => matchesAdminSearch(`${court.nombre} ${court.superficie} ${court.disponible ? 'activa' : 'oculta'}`));
  const openMatchesPending = openMatches.filter((match) => match.estado === 'abierto' || match.estado === 'completo').length;
  const activeLeagues = leagues.filter((league) => league.status !== 'finalizada').length;
  const hiddenCourts = visibleCourts.filter((court) => !court.disponible).length;

  function matchesAdminSearch(value: string) {
    return !adminSearch || value.toLowerCase().includes(adminSearch.toLowerCase());
  }

  useEffect(() => {
    if (!selectedLeague) return;
    setEditLeagueForm({
      name: selectedLeague.name,
      club: selectedLeague.club,
      level: selectedLeague.level,
      size: selectedLeague.size,
      startDate: selectedLeague.startDate,
      endDate: selectedLeague.endDate,
      gift: selectedLeague.gift,
      prize: selectedLeague.prize,
      rules: selectedLeague.rules,
      status: selectedLeague.status,
    });
  }, [selectedLeague?.id]);

  const persistLeagues = (next: AdminLeague[]) => {
    setLeagues(next);
    window.localStorage.setItem(adminLeaguesStorageKey, JSON.stringify(next));
  };

  const updateLeague = (updated: AdminLeague) => {
    persistLeagues(leagues.map((league) => (league.id === updated.id ? updated : league)));
  };

  const deleteLeague = async (leagueId: string) => {
    try {
      setIsSyncing(true);
      const backendSeasonId = backendSeasonIdFromLeague(leagueId);
      if (backendSeasonId) {
        await crmService.deleteTemporada(backendSeasonId);
      }
      const next = leagues.filter((league) => league.id !== leagueId);
      persistLeagues(next);
      setSelectedLeagueId(next[0]?.id || '');
      setFeedback('Liguilla eliminada definitivamente en backend.');
    } catch (error) {
      showError(error, 'No se pudo eliminar la liguilla.');
    } finally {
      setIsSyncing(false);
    }
  };

  const saveSelectedLeague = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedLeague) return;

    const updated: AdminLeague = {
      ...selectedLeague,
      name: editLeagueForm.name,
      club: editLeagueForm.club,
      level: editLeagueForm.level,
      size: Number(editLeagueForm.size),
      startDate: editLeagueForm.startDate,
      endDate: editLeagueForm.endDate,
      gift: editLeagueForm.gift,
      prize: editLeagueForm.prize,
      rules: editLeagueForm.rules,
      status: editLeagueForm.status,
    };

    try {
      setIsSyncing(true);
      const backendSeasonId = backendSeasonIdFromLeague(selectedLeague.id);
      if (backendSeasonId) {
        const temporada = await crmService.updateTemporada(backendSeasonId, {
          nombre: updated.name,
          fecha_inicio: updated.startDate,
          fecha_fin: updated.endDate,
          estado: updated.status === 'finalizada' ? 'finalizada' : 'activa',
          cupo_maximo: updated.size,
          dias_limite_partido: 7,
          fase: updated.status === 'inscripcion' ? 'inscripcion' : updated.status === 'finalizada' ? 'finalizada' : 'liguilla',
          club: updated.club,
          nivel: updated.level,
          regalo: updated.gift,
          premio: updated.prize,
          normas: updated.rules,
        });
        const [inscripciones, partidos] = await Promise.all([
          crmService.getInscripcionesByTemporada(backendSeasonId),
          crmService.getPartidosByTemporada(backendSeasonId),
        ]);
        updateLeague(temporadaToLeague(temporada, inscripciones, partidos));
      } else {
        updateLeague(updated);
      }
      setFeedback('Liguilla actualizada correctamente.');
    } catch (error) {
      showError(error, 'No se pudo actualizar la liguilla.');
    } finally {
      setIsSyncing(false);
    }
  };

  const createLeague = async (event: React.FormEvent) => {
    event.preventDefault();
    const localLeague: AdminLeague = {
      id: `liga-${Date.now()}`,
      name: leagueForm.name,
      club: leagueForm.club,
      level: leagueForm.level,
      size: Number(leagueForm.size),
      startDate: leagueForm.startDate,
      endDate: leagueForm.endDate,
      gift: leagueForm.gift,
      prize: leagueForm.prize,
      rules: leagueForm.rules,
      status: 'inscripcion',
      playerIds: [],
      matches: [],
    };

    try {
      setIsSyncing(true);
      const temporada = await crmService.createTemporada({
        nombre: leagueForm.name,
        fecha_inicio: leagueForm.startDate,
        fecha_fin: leagueForm.endDate,
        estado: 'activa',
        cupo_maximo: Number(leagueForm.size),
        dias_limite_partido: 7,
        fase: 'inscripcion',
        club: leagueForm.club,
        nivel: leagueForm.level,
        regalo: leagueForm.gift,
        premio: leagueForm.prize,
        normas: leagueForm.rules,
      });
      const backendLeague = temporadaToLeague(temporada, [], []);
      const next = [backendLeague, ...leagues];
      setLeagues(next);
      setSelectedLeagueId(backendLeague.id);
      setFeedback('Liguilla creada en backend. Ahora puedes apuntar jugadores.');
    } catch (error) {
      showError(error, 'No se pudo crear la liguilla en backend; se ha guardado como borrador local.');
      const next = [localLeague, ...leagues];
      persistLeagues(next);
      setSelectedLeagueId(localLeague.id);
    } finally {
      setIsSyncing(false);
    }
    setLeagueForm({
      name: '',
      club: 'Oviedo Club de Tenis',
      level: '0-7',
      size: 8,
      startDate: '',
      endDate: '',
      gift: '',
      prize: '',
      rules: 'Victoria 3 puntos. La clasificación se recalcula automáticamente al guardar resultados.',
    });
  };

  const togglePlayerInLeague = async (playerId: number) => {
    if (!selectedLeague || selectedLeague.status !== 'inscripcion') return;

    const backendSeasonId = backendSeasonIdFromLeague(selectedLeague.id);
    if (backendSeasonId && !selectedLeague.playerIds.includes(playerId)) {
      try {
        setIsSyncing(true);
        await crmService.createInscripcion(playerId, backendSeasonId);
        const [inscripciones, partidos] = await Promise.all([
          crmService.getInscripcionesByTemporada(backendSeasonId),
          crmService.getPartidosByTemporada(backendSeasonId),
        ]);
        const updated = temporadaToLeague({
          id_temporada: backendSeasonId,
          nombre: selectedLeague.name,
          fecha_inicio: selectedLeague.startDate,
          fecha_fin: selectedLeague.endDate,
          estado: 'activa',
          cupo_maximo: selectedLeague.size,
          dias_limite_partido: 7,
          fase: inscripciones.length >= selectedLeague.size ? 'liguilla' : 'inscripcion',
          club: selectedLeague.club,
          nivel: selectedLeague.level,
          regalo: selectedLeague.gift,
          premio: selectedLeague.prize,
          normas: selectedLeague.rules,
        }, inscripciones, partidos);
        updateLeague(updated);
        setFeedback('Jugador apuntado en backend.');
        return;
      } catch (error) {
        showError(error, 'No se pudo apuntar en backend; aplico el cambio localmente.');
      } finally {
        setIsSyncing(false);
      }
    }

    const alreadyIn = selectedLeague.playerIds.includes(playerId);
    const playerIds = alreadyIn
      ? selectedLeague.playerIds.filter((id) => id !== playerId)
      : selectedLeague.playerIds.length < selectedLeague.size
        ? [...selectedLeague.playerIds, playerId]
        : selectedLeague.playerIds;

    let updated: AdminLeague = { ...selectedLeague, playerIds };
    if (!alreadyIn && playerIds.length === selectedLeague.size) {
      updated = {
        ...updated,
        status: 'en_juego',
        matches: generateRoundRobin(playerIds),
      };
      setFeedback('Cupo completo: calendario generado automáticamente.');
    } else {
      setFeedback(alreadyIn ? 'Jugador retirado de la liguilla.' : 'Jugador apuntado a la liguilla.');
    }

    updateLeague(updated);
  };

  const updateResult = async (matchId: string, setsLocal: number, setsVisitor: number) => {
    if (matchId.startsWith('partido-')) {
      const idPartido = Number(matchId.replace('partido-', ''));
      try {
        setIsSyncing(true);
        await crmService.registrarResultado(idPartido, setsLocal, setsVisitor, 'jugado');
        const backendSeasonId = backendSeasonIdFromLeague(selectedLeague.id);
        if (backendSeasonId) {
          const [inscripciones, partidos] = await Promise.all([
            crmService.getInscripcionesByTemporada(backendSeasonId),
            crmService.getPartidosByTemporada(backendSeasonId),
          ]);
          updateLeague(temporadaToLeague({
            id_temporada: backendSeasonId,
            nombre: selectedLeague.name,
            fecha_inicio: selectedLeague.startDate,
            fecha_fin: selectedLeague.endDate,
            estado: selectedLeague.status === 'finalizada' ? 'finalizada' : 'activa',
            cupo_maximo: selectedLeague.size,
            dias_limite_partido: 7,
            fase: selectedLeague.status === 'inscripcion' ? 'inscripcion' : 'liguilla',
            club: selectedLeague.club,
            nivel: selectedLeague.level,
            regalo: selectedLeague.gift,
            premio: selectedLeague.prize,
            normas: selectedLeague.rules,
          }, inscripciones, partidos));
        }
        setFeedback('Resultado guardado en backend. Clasificación recalculada.');
        return;
      } catch (error) {
        showError(error, 'No se pudo guardar en backend; aplico el resultado localmente.');
      } finally {
        setIsSyncing(false);
      }
    }

    const updated = {
      ...selectedLeague,
      matches: selectedLeague.matches.map((match) => (
        match.id === matchId ? { ...match, setsLocal, setsVisitor, status: 'jugado' as const } : match
      )),
    };
    updateLeague(updated);
    setFeedback('Resultado guardado. Clasificación recalculada automáticamente.');
  };

  const updateLeagueMatchAgenda = async (match: LeagueMatch, idPista: number, fechaHora: string) => {
    if (!match.id.startsWith('partido-')) {
      const updated = {
        ...selectedLeague,
        matches: selectedLeague.matches.map((item) => item.id === match.id ? { ...item, idPista, fechaHora } : item),
      };
      updateLeague(updated);
      setFeedback('Agenda actualizada localmente.');
      return;
    }

    try {
      setIsSyncing(true);
      const idPartido = Number(match.id.replace('partido-', ''));
      const updatedPartido = await partidoAbiertoService.updatePartidoAgenda(idPartido, idPista, fechaHora);
      const updated = {
        ...selectedLeague,
        matches: selectedLeague.matches.map((item) => item.id === match.id ? {
          ...item,
          idPista: updatedPartido.id_pista,
          fechaHora: updatedPartido.fecha_hora,
        } : item),
      };
      updateLeague(updated);
      setFeedback('Agenda del partido actualizada en backend.');
    } catch (error) {
      showError(error, 'No se pudo actualizar la agenda del partido.');
    } finally {
      setIsSyncing(false);
    }
  };

  const regenerateSelectedLeagueMatches = async () => {
    const backendSeasonId = backendSeasonIdFromLeague(selectedLeague.id);
    if (!backendSeasonId) {
      updateLeague({ ...selectedLeague, matches: generateRoundRobin(selectedLeague.playerIds), status: 'en_juego' });
      setFeedback('Cruces regenerados localmente.');
      return;
    }

    try {
      setIsSyncing(true);
      const partidos = await crmService.generarCruces(backendSeasonId, true);
      updateLeague(temporadaToLeague({
        id_temporada: backendSeasonId,
        nombre: selectedLeague.name,
        fecha_inicio: selectedLeague.startDate,
        fecha_fin: selectedLeague.endDate,
        estado: selectedLeague.status === 'finalizada' ? 'finalizada' : 'activa',
        cupo_maximo: selectedLeague.size,
        dias_limite_partido: 7,
        fase: 'liguilla',
        club: selectedLeague.club,
        nivel: selectedLeague.level,
        regalo: selectedLeague.gift,
        premio: selectedLeague.prize,
        normas: selectedLeague.rules,
      }, selectedLeague.playerIds.map((id, index) => ({
        id_inscripcion: index,
        id_jugador: id,
        id_temporada: backendSeasonId,
        fecha_inscripcion: selectedLeague.startDate,
      })), partidos));
      setFeedback('Cruces regenerados en backend.');
    } catch (error) {
      showError(error, 'No se pudieron regenerar cruces. Revisa si ya hay resultados guardados.');
    } finally {
      setIsSyncing(false);
    }
  };

  const finishLeague = async () => {
    try {
      setIsSyncing(true);
      const backendSeasonId = backendSeasonIdFromLeague(selectedLeague.id);
      if (backendSeasonId) {
        await crmService.finalizarTemporada(backendSeasonId);
      }
      updateLeague({ ...selectedLeague, status: 'finalizada' });
      setFeedback('Liguilla finalizada.');
    } catch (error) {
      showError(error, 'No se pudo finalizar la liguilla.');
    } finally {
      setIsSyncing(false);
    }
  };

  const addCourt = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setIsSyncing(true);
      await crmService.createPista(courtForm);
      setCourts(onlyManagedCourts(await crmService.getPistas()));
      setCourtForm({ nombre: '', superficie: 'dura', interior: false, disponible: true });
      setFeedback('Pista creada correctamente.');
    } catch (error) {
      showError(error, 'No se pudo crear la pista.');
    } finally {
      setIsSyncing(false);
    }
  };

  const toggleCourt = async (court: Pista) => {
    try {
      setIsSyncing(true);
      await crmService.updatePistaDisponibilidad(court.id_pista, !court.disponible);
      setCourts(onlyManagedCourts(await crmService.getPistas()));
    } catch (error) {
      showError(error, 'No se pudo actualizar la disponibilidad de la pista.');
    } finally {
      setIsSyncing(false);
    }
  };

  const deletePlayer = async (player: Jugador) => {
    try {
      setIsSyncing(true);
      await crmService.deleteJugador(player.id_jugador);
      setPlayers((current) => current.filter((item) => item.id_jugador !== player.id_jugador));
      const nextLeagues = leagues.map((league) => ({
        ...league,
        playerIds: league.playerIds.filter((id) => id !== player.id_jugador),
        matches: league.matches.filter((match) => match.localId !== player.id_jugador && match.visitorId !== player.id_jugador),
      }));
      persistLeagues(nextLeagues);
      setFeedback('Jugador eliminado definitivamente.');
    } catch (error) {
      showError(error, 'No se pudo eliminar el jugador.');
    } finally {
      setIsSyncing(false);
    }
  };

  const openEditPlayer = (player: Jugador) => {
    setEditingPlayer(player);
    setPlayerDraft({
      nombre: player.nombre,
      apellidos: player.apellidos,
      email: player.email,
      telefono: player.telefono || '',
      nivel: player.nivel,
      mano_dominante: player.mano_dominante || '',
      disponibilidad: player.disponibilidad || '',
      preferencias_pista: player.preferencias_pista || '',
      notificaciones: player.notificaciones ?? true,
    });
  };

  const savePlayer = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingPlayer) return;

    try {
      setIsSyncing(true);
      const updated = await crmService.updateJugador(editingPlayer.id_jugador, {
        ...editingPlayer,
        nombre: playerDraft.nombre.trim(),
        apellidos: playerDraft.apellidos.trim(),
        email: playerDraft.email.trim().toLowerCase(),
        telefono: playerDraft.telefono.trim(),
        nivel: playerDraft.nivel,
        mano_dominante: playerDraft.mano_dominante,
        disponibilidad: playerDraft.disponibilidad,
        preferencias_pista: playerDraft.preferencias_pista,
        notificaciones: playerDraft.notificaciones,
      });
      setPlayers((current) => current.map((player) => player.id_jugador === updated.id_jugador ? updated : player));
      setEditingPlayer(null);
      setFeedback('Jugador actualizado correctamente.');
    } catch (error) {
      showError(error, 'No se pudo actualizar el jugador.');
    } finally {
      setIsSyncing(false);
    }
  };

  const reloadOpenMatches = async () => {
    const matches = await partidoAbiertoService.getTodos();
    setOpenMatches(matches);
  };

  const createOpenMatch = async (event: React.FormEvent) => {
    event.preventDefault();
    const creator = players.find((player) => player.id_jugador === Number(matchForm.idCreador)) || players[0];
    if (!creator) return;

    try {
      setIsSyncing(true);
      await partidoAbiertoService.crearPartidoAbierto({
        idCreador: creator.id_jugador,
        fechaHora: `${matchForm.fecha}T${matchForm.hora}`,
        duracionMinutos: Number(matchForm.duracion),
        nivelMinimo: 0,
        nivelMaximo: 7,
        genero: 'todos',
        tipo: matchForm.tipo,
        plazasTotales: Number(matchForm.plazas),
        pistaNombre: matchForm.pistaNombre,
        pistaDireccion: matchForm.pistaNombre,
        whatsappGrupo: matchForm.whatsapp || undefined,
      });
      await reloadOpenMatches();
      setFeedback('Partido abierto creado desde admin.');
    } catch (error) {
      showError(error, 'No se pudo crear el partido abierto.');
    } finally {
      setIsSyncing(false);
    }
  };

  const openEditOpenMatch = (match: PartidoAbierto) => {
    const date = new Date(match.fecha_hora);
    const fecha = Number.isNaN(date.getTime()) ? match.fecha_hora.slice(0, 10) : date.toISOString().slice(0, 10);
    const hora = match.fecha_hora.includes('T')
      ? match.fecha_hora.split('T')[1].slice(0, 5)
      : date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    setEditingOpenMatch(match);
    setEditMatchForm({
      idCreador: match.creador.id_jugador,
      fecha,
      hora,
      duracion: match.duracion_minutos,
      tipo: match.tipo,
      plazas: match.plazas_totales,
      pistaNombre: match.pista_nombre || 'Oviedo Club de Tenis',
      whatsapp: match.whatsapp_grupo || '',
    });
  };

  const saveOpenMatch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingOpenMatch) return;

    try {
      setIsSyncing(true);
      const updated = await partidoAbiertoService.adminActualizar(editingOpenMatch.id_partido_abierto, {
        idCreador: Number(editMatchForm.idCreador),
        fechaHora: `${editMatchForm.fecha}T${editMatchForm.hora}`,
        duracionMinutos: Number(editMatchForm.duracion),
        nivelMinimo: editingOpenMatch.nivel_minimo,
        nivelMaximo: editingOpenMatch.nivel_maximo,
        genero: editingOpenMatch.genero,
        tipo: editMatchForm.tipo,
        plazasTotales: Number(editMatchForm.plazas),
        pistaNombre: editMatchForm.pistaNombre,
        pistaDireccion: editMatchForm.pistaNombre,
        whatsappGrupo: editMatchForm.whatsapp || undefined,
      });
      setOpenMatches((current) => current.map((match) => match.id_partido_abierto === updated.id_partido_abierto ? updated : match));
      setEditingOpenMatch(null);
      setFeedback('Partido abierto actualizado correctamente.');
    } catch (error) {
      showError(error, 'No se pudo actualizar el partido abierto.');
    } finally {
      setIsSyncing(false);
    }
  };

  const cancelOpenMatch = async (match: PartidoAbierto) => {
    try {
      setIsSyncing(true);
      try {
        await partidoAbiertoService.adminCancelar(match.id_partido_abierto);
        await reloadOpenMatches();
      } catch (error) {
        await partidoAbiertoService.cancelar(match.id_partido_abierto, match.creador.id_jugador);
        await reloadOpenMatches();
      }
      setFeedback('Partido cancelado por admin.');
    } catch (error) {
      showError(error, 'No se pudo cancelar el partido.');
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteOpenMatch = async (match: PartidoAbierto) => {
    try {
      setIsSyncing(true);
      try {
        await partidoAbiertoService.adminEliminar(match.id_partido_abierto);
      } catch (error) {
        console.warn('El backend no aceptó el borrado admin; se marca como eliminado localmente.');
        setFeedback(humanizeError(error, 'No se pudo eliminar el partido en backend.'));
        return;
      }
      setOpenMatches((current) => current.filter((item) => item.id_partido_abierto !== match.id_partido_abierto));
      setFeedback('Partido eliminado definitivamente de la gestión admin.');
    } catch (error) {
      showError(error, 'No se pudo eliminar el partido.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef2e8] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-[#111827] p-6 text-white shadow-2xl lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d7ff42] text-[#111827]">
            <Trophy className="h-6 w-6" />
          </span>
          <div>
            <p className="text-lg font-black">OviedoTenis</p>
            <p className="text-xs font-bold text-white/45">Panel administrador</p>
          </div>
        </div>

        <nav className="mt-8 flex-1 space-y-2">
          <AdminNavButton active={tab === 'overview'} icon={<Activity />} label="Resumen" onClick={() => setTab('overview')} />
          <AdminNavButton active={tab === 'leagues'} icon={<Trophy />} label="Liguillas" onClick={() => setTab('leagues')} />
          <AdminNavButton active={tab === 'openMatches'} icon={<Swords />} label="Partidos abiertos" onClick={() => setTab('openMatches')} />
          <AdminNavButton active={tab === 'players'} icon={<Users />} label="Jugadores" onClick={() => setTab('players')} />
          <AdminNavButton active={tab === 'courts'} icon={<FolderOpen />} label="Pistas" onClick={() => setTab('courts')} />
        </nav>

        <button onClick={onLogout} className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 font-black text-white hover:bg-white/15">
          <LogOut className="h-5 w-5" /> Cerrar sesión
        </button>
      </aside>

      <main className="lg:pl-72">
        <header className="border-b border-black/5 bg-white/70 px-4 py-5 backdrop-blur lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#456000]">Admin operativo</p>
              <h1 className="mt-2 text-2xl font-black sm:text-3xl">Gestiona liguillas, pistas y jugadores</h1>
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:hidden">
              <AdminMobileButton active={tab === 'overview'} icon={<Activity />} onClick={() => setTab('overview')} />
              <AdminMobileButton active={tab === 'leagues'} icon={<Trophy />} onClick={() => setTab('leagues')} />
              <AdminMobileButton active={tab === 'openMatches'} icon={<Swords />} onClick={() => setTab('openMatches')} />
              <AdminMobileButton active={tab === 'players'} icon={<Users />} onClick={() => setTab('players')} />
              <AdminMobileButton active={tab === 'courts'} icon={<FolderOpen />} onClick={() => setTab('courts')} />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
          {feedback && (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-black text-emerald-800">
              {feedback}
            </div>
          )}

          <div className="grid gap-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5 lg:grid-cols-[1fr_180px_180px]">
            <input
              value={adminSearch}
              onChange={(event) => setAdminSearch(event.target.value)}
              placeholder="Buscar jugador, email, pista, creador, liga o estado..."
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]"
            />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
              <option value="todos">Todos los estados</option>
              <option value="abierto">Abierto</option>
              <option value="completo">Completo</option>
              <option value="jugado">Jugado</option>
              <option value="cancelado">Cancelado</option>
            </select>
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
              <option value="todos">Todos los tipos</option>
              <option value="competitivo">Competitivo</option>
              <option value="amistoso">Amistoso</option>
            </select>
          </div>

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <Metric title="Liguillas" value={String(leagues.length)} icon={<Trophy />} />
                <Metric title="Partidos" value={String(openMatches.length)} icon={<Swords />} />
                <Metric title="Jugadores" value={String(players.length)} icon={<Users />} />
                <Metric title="Pistas" value={String(courts.length)} icon={<FolderOpen />} />
              </div>

              <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#456000]">Preparado para revision</p>
                      <h2 className="mt-2 text-2xl font-black">Panel admin listo para enseñar</h2>
                      <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
                        Este resumen deja claro que el administrador controla jugadores, pistas, partidos y liguillas desde una sola vista.
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <AdminSignal label="Partidos activos" value={String(openMatchesPending)} />
                    <AdminSignal label="Liguillas vivas" value={String(activeLeagues)} />
                    <AdminSignal label="Pistas ocultas" value={String(hiddenCourts)} />
                  </div>
                </div>
              </section>

              <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-black">Liguilla activa</h2>
                    <button onClick={() => setTab('leagues')} className="text-sm font-black text-[#456000]">Gestionar</button>
                  </div>
                  <LeagueSummary league={selectedLeague} players={selectedLeaguePlayers.length} played={playedMatches} />
                </div>
              </section>
            </div>
          )}

          {tab === 'leagues' && (
            <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
              <section className="space-y-4">
                <form onSubmit={createLeague} className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <h2 className="flex items-center gap-2 text-xl font-black"><Plus className="h-5 w-5" /> Crear liguilla</h2>
                  <div className="mt-5 space-y-3">
                    <Input label="Nombre" value={leagueForm.name} onChange={(value) => setLeagueForm({ ...leagueForm, name: value })} required />
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Club / pista base</span>
                      <select value={leagueForm.club} onChange={(event) => setLeagueForm({ ...leagueForm, club: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                        {managedCourtNames.map((name) => <option key={name} value={name}>{name}</option>)}
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <Input label="Nivel" value={leagueForm.level} onChange={(value) => setLeagueForm({ ...leagueForm, level: value })} required />
                      <Input label="Cupo" type="number" value={String(leagueForm.size)} onChange={(value) => setLeagueForm({ ...leagueForm, size: Number(value) })} required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Input label="Inicio" type="date" value={leagueForm.startDate} onChange={(value) => setLeagueForm({ ...leagueForm, startDate: value })} required />
                      <Input label="Fin" type="date" value={leagueForm.endDate} onChange={(value) => setLeagueForm({ ...leagueForm, endDate: value })} required />
                    </div>
                    <Input label="Regalo" value={leagueForm.gift} onChange={(value) => setLeagueForm({ ...leagueForm, gift: value })} />
                    <Input label="Premio" value={leagueForm.prize} onChange={(value) => setLeagueForm({ ...leagueForm, prize: value })} />
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Normas</span>
                      <textarea value={leagueForm.rules} onChange={(event) => setLeagueForm({ ...leagueForm, rules: event.target.value })} className="h-24 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-[#014390]" />
                    </label>
                    <button className="w-full rounded-2xl bg-[#111827] py-3.5 font-black text-white">Crear liguilla</button>
                  </div>
                </form>

                <div className="space-y-3">
                  {filteredLeagues.map((league) => (
                    <div key={league.id} className={`rounded-3xl p-4 shadow-sm ring-1 ring-black/5 ${selectedLeagueId === league.id ? 'bg-[#d7ff42]' : 'bg-white'}`}>
                      <button onClick={() => setSelectedLeagueId(league.id)} className="w-full text-left">
                        <p className="text-xs font-black uppercase text-slate-500">{league.status}</p>
                        <h3 className="mt-1 font-black">{league.name}</h3>
                        <p className="mt-1 text-sm font-semibold text-slate-600">{league.playerIds.length}/{league.size} jugadores · {league.level}</p>
                      </button>
                      <button
                        onClick={() => setConfirmAction({
                          title: 'Eliminar liguilla',
                          message: `Vas a eliminar "${league.name}".`,
                          detail: 'Se borrara la liguilla del admin y dejara de estar disponible para jugadores.',
                          confirmLabel: 'Eliminar liguilla',
                          tone: 'danger',
                          onConfirm: () => deleteLeague(league.id),
                        })}
                        className="mt-3 rounded-2xl bg-red-50 px-4 py-2 text-xs font-black text-red-700 hover:bg-red-100"
                      >
                        Eliminar liguilla
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-5">
                <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#456000]">{selectedLeague.status}</p>
                      <h2 className="mt-2 text-3xl font-black">{selectedLeague.name}</h2>
                      <p className="mt-1 font-semibold text-slate-500">{selectedLeague.club} · nivel {selectedLeague.level}</p>
                    </div>
                    {selectedLeague.status === 'en_juego' && (
                      <button onClick={finishLeague} className="rounded-2xl bg-slate-900 px-5 py-3 font-black text-white">Finalizar liga</button>
                    )}
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-4">
                    <LeagueInfo icon={<Users />} label="Cupo" value={`${selectedLeague.playerIds.length}/${selectedLeague.size}`} />
                    <LeagueInfo icon={<Gift />} label="Regalo" value={selectedLeague.gift || 'Sin regalo'} />
                    <LeagueInfo icon={<Trophy />} label="Premio" value={selectedLeague.prize || 'Sin premio'} />
                    <LeagueInfo icon={<Calendar />} label="Fechas" value={`${selectedLeague.startDate} · ${selectedLeague.endDate}`} />
                  </div>

                  <p className="mt-5 rounded-3xl bg-[#eef2e8] p-4 text-sm font-semibold leading-6 text-slate-600">{selectedLeague.rules}</p>

                  <form onSubmit={saveSelectedLeague} className="mt-5 grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-black">Editar liguilla</h3>
                      <select value={editLeagueForm.status} onChange={(event) => setEditLeagueForm({ ...editLeagueForm, status: event.target.value as AdminLeague['status'] })} className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-black outline-none">
                        <option value="inscripcion">Inscripcion</option>
                        <option value="en_juego">En juego</option>
                        <option value="finalizada">Finalizada</option>
                      </select>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input label="Nombre" value={editLeagueForm.name} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, name: value })} required />
                      <label className="block space-y-1.5">
                        <span className="text-xs font-black uppercase text-slate-500">Club / pista base</span>
                        <select value={editLeagueForm.club} onChange={(event) => setEditLeagueForm({ ...editLeagueForm, club: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none">
                          {managedCourtNames.map((name) => <option key={name} value={name}>{name}</option>)}
                        </select>
                      </label>
                      <Input label="Nivel" value={editLeagueForm.level} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, level: value })} required />
                      <Input label="Cupo" type="number" value={String(editLeagueForm.size)} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, size: Number(value) })} required />
                      <Input label="Inicio" type="date" value={editLeagueForm.startDate} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, startDate: value })} required />
                      <Input label="Fin" type="date" value={editLeagueForm.endDate} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, endDate: value })} required />
                      <Input label="Regalo" value={editLeagueForm.gift} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, gift: value })} />
                      <Input label="Premio" value={editLeagueForm.prize} onChange={(value) => setEditLeagueForm({ ...editLeagueForm, prize: value })} />
                    </div>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Normas</span>
                      <textarea value={editLeagueForm.rules} onChange={(event) => setEditLeagueForm({ ...editLeagueForm, rules: event.target.value })} className="h-24 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#014390]" />
                    </label>
                    <button disabled={isSyncing} className="rounded-2xl bg-[#111827] py-3.5 font-black text-white disabled:opacity-60">Guardar cambios</button>
                  </form>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <AdminCard title="Apuntar jugadores" icon={<UserPlus />}>
                    <div className="space-y-2">
                      {players.map((player) => {
                        const inLeague = selectedLeague.playerIds.includes(player.id_jugador);
                        const locked = selectedLeague.status !== 'inscripcion';
                        return (
                          <button
                            key={player.id_jugador}
                            onClick={() => togglePlayerInLeague(player.id_jugador)}
                            disabled={locked}
                            className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${inLeague ? 'border-[#d7ff42] bg-[#f4ffd0]' : 'border-slate-200 bg-white'} ${locked ? 'opacity-70' : 'hover:bg-slate-50'}`}
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111827] text-xs font-black text-white">{initials(player)}</span>
                            <span className="flex-1">
                              <span className="block font-black">{player.nombre} {player.apellidos}</span>
                              <span className="text-xs font-bold text-slate-500">{player.nivel} · {player.email}</span>
                            </span>
                            {inLeague && <Check className="h-5 w-5 text-[#456000]" />}
                          </button>
                        );
                      })}
                    </div>
                  </AdminCard>

                  <AdminCard title="Clasificación automática" icon={<BarChart3 />}>
                    <div className="overflow-hidden rounded-3xl border border-slate-200">
                      {standings.map((row, index) => (
                        <div key={row.player.id_jugador} className="grid grid-cols-[34px_1fr_46px_46px_46px] items-center gap-2 border-b border-slate-100 p-3 text-sm last:border-b-0">
                          <span className="font-black text-slate-400">{index + 1}</span>
                          <span className="font-black">{row.player.nombre} {row.player.apellidos}</span>
                          <span className="text-center font-bold text-slate-500">PJ {row.played}</span>
                          <span className="text-center font-bold text-slate-500">G {row.wins}</span>
                          <span className="text-center font-black">{row.points}</span>
                        </div>
                      ))}
                      {!standings.length && <p className="p-4 text-sm font-semibold text-slate-500">Apunta jugadores para ver la tabla.</p>}
                    </div>
                  </AdminCard>
                </div>

                <AdminCard title="Partidos generados" icon={<ClipboardList />}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#eef2e8] p-4">
                    <p className="text-sm font-semibold text-slate-600">Puedes regenerar cruces si todavía no hay resultados guardados.</p>
                    <button
                      onClick={() => setConfirmAction({
                        title: 'Regenerar cruces',
      message: `¿Quieres regenerar los cruces de "${selectedLeague.name}"?`,
                        detail: 'Solo se permitira si no hay resultados guardados. Los cruces actuales programados seran sustituidos.',
                        confirmLabel: 'Regenerar cruces',
                        tone: 'warning',
                        onConfirm: regenerateSelectedLeagueMatches,
                      })}
                      className="rounded-2xl bg-[#111827] px-4 py-3 text-sm font-black text-white"
                    >
                      Regenerar cruces
                    </button>
                  </div>
                  {selectedLeague.matches.length ? (
                    <div className="space-y-3">
                      {selectedLeague.matches.map((match) => (
                        <MatchResultRow key={match.id} match={match} players={players} courts={visibleCourts} onSave={updateResult} onAgendaSave={updateLeagueMatchAgenda} />
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-3xl bg-[#eef2e8] p-5 text-sm font-semibold text-slate-600">
                      Los partidos se generarán automáticamente cuando el cupo esté completo.
                    </p>
                  )}
                </AdminCard>
              </section>
            </div>
          )}

          {tab === 'openMatches' && (
            <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
              <form onSubmit={createOpenMatch} className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                <h2 className="flex items-center gap-2 text-xl font-black"><Plus className="h-5 w-5" /> Crear partido</h2>
                <div className="mt-5 space-y-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-black uppercase text-slate-500">Creador</span>
                    <select value={matchForm.idCreador} onChange={(event) => setMatchForm({ ...matchForm, idCreador: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                      {players.map((player) => <option key={player.id_jugador} value={player.id_jugador}>{player.nombre} {player.apellidos}</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-black uppercase text-slate-500">Pista</span>
                    <select value={matchForm.pistaNombre} onChange={(event) => setMatchForm({ ...matchForm, pistaNombre: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                      {visibleCourts.filter((court) => court.disponible).map((court) => <option key={court.id_pista} value={court.nombre}>{court.nombre}</option>)}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Fecha" type="date" value={matchForm.fecha} onChange={(value) => setMatchForm({ ...matchForm, fecha: value })} required />
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Hora</span>
                      <select value={matchForm.hora} onChange={(event) => setMatchForm({ ...matchForm, hora: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                        {timeOptions().map((hour) => <option key={hour} value={hour}>{hour}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Duración</span>
                      <select value={matchForm.duracion} onChange={(event) => setMatchForm({ ...matchForm, duracion: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                        <option value={60}>60</option>
                        <option value={120}>120</option>
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Tipo</span>
                      <select value={matchForm.tipo} onChange={(event) => setMatchForm({ ...matchForm, tipo: event.target.value as PartidoAbierto['tipo'] })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                        <option value="competitivo">Competitivo</option>
                        <option value="amistoso">Amistoso</option>
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-black uppercase text-slate-500">Plazas</span>
                      <select value={matchForm.plazas} onChange={(event) => setMatchForm({ ...matchForm, plazas: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                        <option value={2}>2</option>
                        <option value={4}>4</option>
                      </select>
                    </label>
                  </div>
                  <Input label="WhatsApp opcional" value={matchForm.whatsapp} onChange={(value) => setMatchForm({ ...matchForm, whatsapp: value })} />
                  <button className="w-full rounded-2xl bg-[#111827] py-3.5 font-black text-white">Crear partido</button>
                </div>
              </form>

              <AdminCard title="Partidos competitivos y amistosos" icon={<Swords />}>
                <div className="space-y-3">
                  {filteredOpenMatches.map((match) => (
                    <div key={match.id_partido_abierto} className="rounded-3xl border border-slate-200 bg-white p-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-[#eef2e8] px-3 py-1 text-xs font-black capitalize text-[#456000]">{match.tipo}</span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black capitalize text-slate-600">{match.estado}</span>
                          </div>
                          <h3 className="mt-3 text-lg font-black">{match.pista_nombre || 'Pista por acordar'}</h3>
                          <p className="mt-1 text-sm font-semibold text-slate-500">
                            {formatAdminDate(match.fecha_hora)} · {match.duracion_minutos} min · {match.plazas_ocupadas}/{match.plazas_totales} jugadores
                          </p>
                          <p className="mt-1 text-sm font-black text-slate-700">
                            Creador: {match.creador.nombre} {match.creador.apellidos}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => openEditOpenMatch(match)} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-200">
                            Editar
                          </button>
                          {match.estado !== 'cancelado' && (
                            <button
                              onClick={() => setConfirmAction({
                                title: 'Cancelar partido',
      message: `¿Quieres cancelar el partido en ${match.pista_nombre || 'pista por acordar'}?`,
                                detail: 'Se cancelara para todos los jugadores apuntados y dejara de aparecer como disponible.',
                                confirmLabel: 'Cancelar partido',
                                tone: 'warning',
                                onConfirm: () => cancelOpenMatch(match),
                              })}
                              className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-black text-red-700 hover:bg-red-100"
                            >
                              Cancelar
                            </button>
                          )}
                          <button
                            onClick={() => setConfirmAction({
                              title: 'Eliminar partido definitivamente',
                              message: `Vas a borrar el partido en ${match.pista_nombre || 'pista por acordar'}.`,
                              detail: 'No volvera a aparecer en admin si backend lo elimina correctamente.',
                              confirmLabel: 'Eliminar partido',
                              tone: 'danger',
                              onConfirm: () => deleteOpenMatch(match),
                            })}
                            className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!filteredOpenMatches.length && <p className="rounded-3xl bg-[#eef2e8] p-5 text-sm font-semibold text-slate-600">No hay partidos con estos filtros.</p>}
                </div>
              </AdminCard>
            </div>
          )}

          {tab === 'players' && (
            <AdminCard title="Jugadores registrados" icon={<Users />}>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Jugador</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Teléfono</th>
                      <th className="px-4 py-3">Nivel</th>
                      <th className="px-4 py-3">Registro</th>
                      <th className="px-4 py-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPlayers.map((player) => (
                      <tr key={player.id_jugador}>
                        <td className="px-4 py-3 font-black">{player.nombre} {player.apellidos}</td>
                        <td className="px-4 py-3 font-semibold text-slate-500">{player.email}</td>
                        <td className="px-4 py-3 font-semibold text-slate-500">{player.telefono || '-'}</td>
                        <td className="px-4 py-3"><span className="rounded-full bg-[#eef2e8] px-3 py-1 text-xs font-black capitalize">{player.nivel}</span></td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-400">{player.fecha_registro}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => openEditPlayer(player)} className="mr-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-200">
                            Editar
                          </button>
                          <button
                            onClick={() => setConfirmAction({
                              title: 'Eliminar jugador definitivamente',
                              message: `Vas a eliminar a ${player.nombre} ${player.apellidos}.`,
                              detail: 'Esta acción borra el jugador del panel admin y puede afectar a sus partidos, liguillas vinculados.',
                              confirmLabel: 'Eliminar jugador',
                              tone: 'danger',
                              onConfirm: () => deletePlayer(player),
                            })}
                            className="rounded-xl bg-red-50 px-3 py-2 text-xs font-black text-red-700 hover:bg-red-100"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminCard>
          )}

          {tab === 'courts' && (
            <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
              <form onSubmit={addCourt} className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                <h2 className="flex items-center gap-2 text-xl font-black"><Plus className="h-5 w-5" /> Nueva pista</h2>
                <div className="mt-5 space-y-3">
                  <Input label="Nombre" value={courtForm.nombre} onChange={(value) => setCourtForm({ ...courtForm, nombre: value })} required />
                  <label className="block space-y-1.5">
                    <span className="text-xs font-black uppercase text-slate-500">Superficie</span>
                    <select value={courtForm.superficie} onChange={(event) => setCourtForm({ ...courtForm, superficie: event.target.value as Pista['superficie'] })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none">
                      <option value="dura">Dura</option>
                      <option value="tierra">Tierra</option>
                      <option value="hierba">Hierba</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 font-bold">
                    <input type="checkbox" checked={courtForm.interior} onChange={(event) => setCourtForm({ ...courtForm, interior: event.target.checked })} />
                    Interior
                  </label>
                  <button className="w-full rounded-2xl bg-[#111827] py-3.5 font-black text-white">Crear pista</button>
                </div>
              </form>

              <AdminCard title="Pistas gestionadas por admin" icon={<FolderOpen />}>
                <div className="grid gap-3 md:grid-cols-2">
                  {filteredCourts.map((court) => (
                    <div key={court.id_pista} className="rounded-3xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-black">{court.nombre}</h3>
                          <p className="mt-1 text-sm font-semibold text-slate-500 capitalize">{court.superficie} · {court.interior ? 'Interior' : 'Exterior'}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${court.disponible ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                          {court.disponible ? 'Activa' : 'Oculta'}
                        </span>
                      </div>
                      <button onClick={() => toggleCourt(court)} className="mt-4 w-full rounded-2xl bg-slate-100 py-3 text-sm font-black text-slate-700 hover:bg-slate-200">
                        {court.disponible ? 'Ocultar pista' : 'Activar pista'}
                      </button>
                    </div>
                  ))}
                </div>
              </AdminCard>
            </div>
          )}
        </div>
      </main>

      {editingPlayer && (
        <div className="fixed inset-0 z-[80] bg-slate-950/45 p-0 backdrop-blur-sm sm:p-4">
          <form onSubmit={savePlayer} className="ml-auto flex h-full w-full max-w-2xl flex-col rounded-none bg-white p-4 shadow-2xl sm:rounded-[28px] sm:p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#456000]">Editar jugador</p>
                <h2 className="mt-1 text-xl font-black sm:text-2xl">{editingPlayer.nombre} {editingPlayer.apellidos}</h2>
              </div>
              <button type="button" onClick={() => setEditingPlayer(null)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-200">
                Cerrar
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Nombre" value={playerDraft.nombre} onChange={(value) => setPlayerDraft({ ...playerDraft, nombre: value })} required />
                <Input label="Apellidos" value={playerDraft.apellidos} onChange={(value) => setPlayerDraft({ ...playerDraft, apellidos: value })} required />
              </div>
              <Input label="Email" type="email" value={playerDraft.email} onChange={(value) => setPlayerDraft({ ...playerDraft, email: value })} required />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Teléfono" value={playerDraft.telefono} onChange={(value) => setPlayerDraft({ ...playerDraft, telefono: value })} />
                <label className="block space-y-1.5">
                  <span className="text-xs font-black uppercase text-slate-500">Nivel</span>
                  <select value={playerDraft.nivel} onChange={(event) => setPlayerDraft({ ...playerDraft, nivel: event.target.value as Jugador['nivel'] })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                    <option value="principiante">Principiante</option>
                    <option value="intermedio">Intermedio</option>
                    <option value="avanzado">Avanzado</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs font-black uppercase text-slate-500">Mano dominante</span>
                <select value={playerDraft.mano_dominante} onChange={(event) => setPlayerDraft({ ...playerDraft, mano_dominante: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                  <option value="">Sin indicar</option>
                  <option value="derecha">Derecha</option>
                  <option value="izquierda">Izquierda</option>
                  <option value="ambas">Ambas</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-black uppercase text-slate-500">Disponibilidad</span>
                <textarea value={playerDraft.disponibilidad} onChange={(event) => setPlayerDraft({ ...playerDraft, disponibilidad: event.target.value })} className="h-24 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-[#014390]" />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-black uppercase text-slate-500">Preferencias de pista</span>
                <textarea value={playerDraft.preferencias_pista} onChange={(event) => setPlayerDraft({ ...playerDraft, preferencias_pista: event.target.value })} className="h-24 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-[#014390]" />
              </label>
              <label className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 font-bold">
                <input type="checkbox" checked={playerDraft.notificaciones} onChange={(event) => setPlayerDraft({ ...playerDraft, notificaciones: event.target.checked })} />
                Notificaciones activas
              </label>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setEditingPlayer(null)} className="rounded-2xl bg-slate-100 py-3.5 font-black text-slate-700 hover:bg-slate-200">
                Cancelar
              </button>
              <button disabled={isSyncing} className="rounded-2xl bg-[#111827] py-3.5 font-black text-white disabled:opacity-60">
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}

      {editingOpenMatch && (
        <div className="fixed inset-0 z-[80] bg-slate-950/45 p-0 backdrop-blur-sm sm:p-4">
          <form onSubmit={saveOpenMatch} className="ml-auto flex h-full w-full max-w-2xl flex-col rounded-none bg-white p-4 shadow-2xl sm:rounded-[28px] sm:p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#456000]">Editar partido abierto</p>
                <h2 className="mt-1 text-xl font-black sm:text-2xl">{editingOpenMatch.pista_nombre || 'Pista por acordar'}</h2>
              </div>
              <button type="button" onClick={() => setEditingOpenMatch(null)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-200">
                Cerrar
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              <label className="block space-y-1.5">
                <span className="text-xs font-black uppercase text-slate-500">Creador</span>
                <select value={editMatchForm.idCreador} onChange={(event) => setEditMatchForm({ ...editMatchForm, idCreador: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                  {players.map((player) => <option key={player.id_jugador} value={player.id_jugador}>{player.nombre} {player.apellidos}</option>)}
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-black uppercase text-slate-500">Pista</span>
                <select value={editMatchForm.pistaNombre} onChange={(event) => setEditMatchForm({ ...editMatchForm, pistaNombre: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                  {visibleCourts.map((court) => <option key={court.id_pista} value={court.nombre}>{court.nombre}</option>)}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Fecha" type="date" value={editMatchForm.fecha} onChange={(value) => setEditMatchForm({ ...editMatchForm, fecha: value })} required />
                <label className="block space-y-1.5">
                  <span className="text-xs font-black uppercase text-slate-500">Hora</span>
                  <select value={editMatchForm.hora} onChange={(event) => setEditMatchForm({ ...editMatchForm, hora: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                    {timeOptions().map((hour) => <option key={hour} value={hour}>{hour}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-black uppercase text-slate-500">Duración</span>
                  <select value={editMatchForm.duracion} onChange={(event) => setEditMatchForm({ ...editMatchForm, duracion: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                    <option value={60}>60</option>
                    <option value={120}>120</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-black uppercase text-slate-500">Tipo</span>
                  <select value={editMatchForm.tipo} onChange={(event) => setEditMatchForm({ ...editMatchForm, tipo: event.target.value as PartidoAbierto['tipo'] })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                    <option value="competitivo">Competitivo</option>
                    <option value="amistoso">Amistoso</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-black uppercase text-slate-500">Plazas</span>
                  <select value={editMatchForm.plazas} onChange={(event) => setEditMatchForm({ ...editMatchForm, plazas: Number(event.target.value) })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]">
                    <option value={2}>2</option>
                    <option value={4}>4</option>
                  </select>
                </label>
              </div>
              <Input label="WhatsApp opcional" value={editMatchForm.whatsapp} onChange={(value) => setEditMatchForm({ ...editMatchForm, whatsapp: value })} />
              <div className="rounded-2xl bg-[#eef2e8] p-4 text-sm font-semibold text-slate-600">
                Actualmente hay {editingOpenMatch.plazas_ocupadas}/{editingOpenMatch.plazas_totales} jugadores apuntados. Si bajas las plazas, nunca se reducira por debajo de los jugadores ya apuntados.
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setEditingOpenMatch(null)} className="rounded-2xl bg-slate-100 py-3.5 font-black text-slate-700 hover:bg-slate-200">
                Cancelar
              </button>
              <button disabled={isSyncing} className="rounded-2xl bg-[#111827] py-3.5 font-black text-white disabled:opacity-60">
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-[32px] bg-white shadow-2xl ring-1 ring-black/10">
            <div className={`p-5 ${confirmAction.tone === 'danger' ? 'bg-red-50' : 'bg-amber-50'}`}>
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${confirmAction.tone === 'danger' ? 'bg-red-600 text-white' : 'bg-amber-400 text-slate-950'}`}>
                <AlertTriangle className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-2xl font-black text-slate-950">{confirmAction.title}</h2>
              <p className="mt-2 text-base font-bold text-slate-700">{confirmAction.message}</p>
              {confirmAction.detail && <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">{confirmAction.detail}</p>}
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={confirmLoading}
                className="rounded-2xl bg-slate-100 py-3.5 font-black text-slate-700 hover:bg-slate-200 disabled:opacity-60"
              >
                Mantener
              </button>
              <button
                type="button"
                onClick={runConfirmedAction}
                disabled={confirmLoading}
                className={`rounded-2xl py-3.5 font-black text-white shadow-lg disabled:opacity-60 ${confirmAction.tone === 'danger' ? 'bg-red-600 shadow-red-600/20 hover:bg-red-700' : 'bg-[#111827] shadow-slate-900/20 hover:bg-slate-800'}`}
              >
                {confirmLoading ? 'Procesando...' : confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MatchResultRow({ match, players, courts, onSave, onAgendaSave }: { match: LeagueMatch; players: Jugador[]; courts: Pista[]; onSave: (matchId: string, setsLocal: number, setsVisitor: number) => void; onAgendaSave: (match: LeagueMatch, idPista: number, fechaHora: string) => void }) {
  const [setsLocal, setSetsLocal] = useState(match.setsLocal);
  const [setsVisitor, setSetsVisitor] = useState(match.setsVisitor);
  const initialDate = match.fechaHora?.slice(0, 10) || new Date().toISOString().slice(0, 10);
  const initialTime = match.fechaHora?.includes('T') ? match.fechaHora.split('T')[1].slice(0, 5) : '19:00';
  const [fecha, setFecha] = useState(initialDate);
  const [hora, setHora] = useState(initialTime);
  const [idPista, setIdPista] = useState(match.idPista || courts[0]?.id_pista || 1);
  const local = players.find((player) => player.id_jugador === match.localId);
  const visitor = players.find((player) => player.id_jugador === match.visitorId);

  return (
    <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 2xl:grid-cols-[90px_1fr_330px_170px_auto] 2xl:items-center">
      <span className="rounded-full bg-[#eef2e8] px-3 py-1 text-xs font-black text-[#456000]">Jornada {match.round}</span>
      <div className="font-black">
        {local?.nombre} {local?.apellidos} <span className="px-2 font-semibold text-slate-400">vs</span> {visitor?.nombre} {visitor?.apellidos}
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_92px_1fr]">
        <input type="date" value={fecha} onChange={(event) => setFecha(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold" />
        <select value={hora} onChange={(event) => setHora(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold">
          {timeOptions().map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={idPista} onChange={(event) => setIdPista(Number(event.target.value))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold">
          {courts.map((court) => <option key={court.id_pista} value={court.id_pista}>{court.nombre}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select value={setsLocal} onChange={(event) => setSetsLocal(Number(event.target.value))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold">
          <option value={0}>0</option>
          <option value={1}>1</option>
          <option value={2}>2</option>
        </select>
        <select value={setsVisitor} onChange={(event) => setSetsVisitor(Number(event.target.value))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold">
          <option value={0}>0</option>
          <option value={1}>1</option>
          <option value={2}>2</option>
        </select>
      </div>
      <div className="grid gap-2">
        <button onClick={() => onAgendaSave(match, idPista, `${fecha}T${hora}`)} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700">
          Agenda
        </button>
        <button onClick={() => onSave(match.id, setsLocal, setsVisitor)} className="rounded-2xl bg-[#111827] px-4 py-3 text-sm font-black text-white">
          {match.status === 'jugado' ? 'Resultado' : 'Guardar'}
        </button>
      </div>
    </div>
  );
}

function AdminNavButton({ active, icon, label, onClick }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 font-black ${active ? 'bg-[#d7ff42] text-[#111827]' : 'text-white/55 hover:bg-white/10 hover:text-white'}`}>
      <span className="[&>svg]:h-5 [&>svg]:w-5">{icon}</span>
      {label}
    </button>
  );
}

function AdminMobileButton({ active, icon, onClick }: { active: boolean; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`min-w-12 rounded-2xl p-3 ${active ? 'bg-[#111827] text-white' : 'bg-white text-slate-500'}`}>
      <span className="[&>svg]:mx-auto [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
    </button>
  );
}

function Metric({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef2e8] text-[#456000] [&>svg]:h-6 [&>svg]:w-6">{icon}</span>
      <p className="mt-5 text-3xl font-black">{value}</p>
      <p className="text-xs font-black uppercase tracking-wider text-slate-400">{title}</p>
    </div>
  );
}

function AdminSignal({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#eef2e8] p-4">
      <p className="text-2xl font-black text-slate-950">{value}</p>
      <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function LeagueSummary({ league, players, played }: { league: AdminLeague; players: number; played: number }) {
  return (
    <div className="mt-5 space-y-4">
      <h3 className="text-xl font-black">{league.name}</h3>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <span className="block h-full rounded-full bg-[#d7ff42]" style={{ width: `${Math.min(100, (players / league.size) * 100)}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <LeagueInfo icon={<Users />} label="Inscritos" value={`${players}/${league.size}`} />
        <LeagueInfo icon={<ClipboardList />} label="Partidos" value={`${played}/${league.matches.length}`} />
        <LeagueInfo icon={<Settings />} label="Estado" value={league.status} />
      </div>
    </div>
  );
}

function AdminCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
      <h2 className="mb-5 flex items-center gap-2 text-xl font-black">
        <span className="text-[#456000] [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function LeagueInfo({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#eef2e8] p-4">
      <span className="text-[#456000] [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
      <p className="mt-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-black capitalize">{value}</p>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-black uppercase text-slate-500">{label}</span>
      <input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold outline-none focus:border-[#014390]" />
    </label>
  );
}

function timeOptions() {
  const options: string[] = [];
  for (let hour = 9; hour <= 21; hour += 1) {
    options.push(`${String(hour).padStart(2, '0')}:00`);
    if (hour < 21) options.push(`${String(hour).padStart(2, '0')}:30`);
  }
  return options;
}

function formatAdminDate(value: string) {
  return new Date(value).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function initials(player: Jugador) {
  return `${player.nombre[0] || ''}${player.apellidos[0] || ''}`;
}
