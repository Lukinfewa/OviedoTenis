import { useEffect, useMemo, useState } from 'react';
import {
    ArrowLeft,
    BarChart3,
    Bell,
    Calendar,
    ChevronRight,
    Clock,
    Compass,
    Cookie,
    CreditCard,
    FileText,
    HelpCircle,
    Home,
    Info,
    LogOut,
    MapPin,
    Settings,
    Plus,
    Search,
    Shield,
    Swords,
    Trophy,
    User,
    UserCircle,
    Users,
} from 'lucide-react';
import { crmService, humanizeError, partidoAbiertoService } from '../services/api';
import type { Jugador, PartidoAbierto } from '../types';
import {
    generateRoundRobin,
    backendSeasonIdFromLeague,
    readAdminLeagues,
    temporadaToLeague,
    toPlayerCompetitions,
    writeAdminLeagues,
    type AdminLeague,
    type Competition,
    type CompetitionMatch,
    type CompetitionPlayer,
} from '../lib/adminLeagues';
import CrearPartidoModal from './CrearPartidoModal';
import DetallePartidoModal from './DetallePartidoModal';
import PartidoCard from './PartidoCard';

interface Props {
    jugador: Jugador;
    onLogout: () => void;
}

type Tab = 'home' | 'matches' | 'competitions' | 'profile';
type Panel = 'reserve' | 'learn' | 'search' | null;
type ProfilePanel = 'edit' | 'reservations' | 'payments' | 'settings' | 'help' | 'how' | 'terms' | 'privacy' | 'cookies' | null;

type CompetitionTab = 'available' | 'mine';

const courts = [
    { name: 'Pista Tenis Centro Asturiano', zone: 'Centro Asturiano', image: '/images/pista-centro-asturiano.jpg', bookingUrl: 'https://www.tenispadelcao.es/reservartenis.html' },
    { name: 'Club Tenis Oviedo', zone: 'Parque de Invierno', image: '/images/club-tenis-oviedo.jpg', bookingUrl: 'https://www.rcto.org/precios-alquileres-instalaciones-deportivas/' },
    { name: 'Parque del Oeste', zone: 'La Ería', image: '/images/parque-del-oeste.webp', bookingUrl: 'https://oviedo.i2a.es/CronosWeb/Login' },
    { name: 'Pista Tenis El Cristo', zone: 'El Cristo', image: '/images/pista-el-cristo.jpg', bookingUrl: 'https://oviedo.i2a.es/CronosWeb/Login' },
    { name: 'Pista Tenis San Lázaro', zone: 'San Lázaro', image: '/images/pista-san-lazaro.webp', bookingUrl: 'https://oviedo.i2a.es/CronosWeb/Login' },
    { name: 'Pista Tenis La Corredoria', zone: 'La Corredoria', image: '/images/pista-la-corredoria.webp', bookingUrl: 'https://oviedo.i2a.es/CronosWeb/Login' },
];

const classes = [
    { title: 'Tecnica de saque', coach: 'Marta Suarez', when: 'Hoy - 18:30', level: 'Intermedio' },
    { title: 'Defensa y consistencia', coach: 'Pablo Nunez', when: 'Jueves - 19:00', level: 'Avanzado' },
    { title: 'Primeros peloteos', coach: 'Club Oviedo', when: 'Sabado - 10:30', level: 'Principiante' },
];

export default function PlayerDashboard({ jugador, onLogout }: Props) {
    const [partidos, setPartidos] = useState<PartidoAbierto[]>([]);
    const [historyMatches, setHistoryMatches] = useState<PartidoAbierto[]>([]);
    const [selected, setSelected] = useState<PartidoAbierto | null>(null);
    const [showCreate, setShowCreate] = useState(false);
    const [panel, setPanel] = useState<Panel>(null);
    const [profilePanel, setProfilePanel] = useState<ProfilePanel>(null);
    const [tab, setTab] = useState<Tab>('home');
    const [query, setQuery] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [feedback, setFeedback] = useState('');
    const [loading, setLoading] = useState(true);
    const [competitionTab, setCompetitionTab] = useState<CompetitionTab>('available');
    const [selectedCompetition, setSelectedCompetition] = useState<Competition | null>(null);
    const [joinedCompetitionIds, setJoinedCompetitionIds] = useState<string[]>([]);
    const [adminLeagues, setAdminLeagues] = useState<AdminLeague[]>([]);
    const [registeredPlayers, setRegisteredPlayers] = useState<Jugador[]>([jugador]);
    const [profilePhoto, setProfilePhoto] = useState('');

    const loadPartidos = async () => {
        try {
            setLoading(true);
            const [openItems, myItems] = await Promise.all([
                partidoAbiertoService.getPartidosAbiertos(),
                partidoAbiertoService.getPorJugador(jugador.id_jugador),
            ]);
            setPartidos(openItems);
            setHistoryMatches(myItems);
        } catch (error) {
            console.error(error);
            setPartidos([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPartidos();
        const loadPlayersAndLeagues = async () => {
            try {
                const [items, temporadas] = await Promise.all([
                    crmService.getJugadores(),
                    crmService.getTemporadas(),
                ]);
                const players = items.length ? items : [jugador];
                setRegisteredPlayers(players);

                if (temporadas.length) {
                    const backendLeagues = await Promise.all(temporadas.map(async (temporada) => {
                        const [inscripciones, partidos] = await Promise.all([
                            crmService.getInscripcionesByTemporada(temporada.id_temporada),
                            crmService.getPartidosByTemporada(temporada.id_temporada),
                        ]);
                        return temporadaToLeague(temporada, inscripciones, partidos);
                    }));
                    setAdminLeagues(backendLeagues);
                    setJoinedCompetitionIds(backendLeagues
                        .filter((league) => league.playerIds.includes(jugador.id_jugador))
                        .map((league) => league.id));
                }
            } catch {
                setRegisteredPlayers([jugador]);
            }
        };
        loadPlayersAndLeagues();
    }, []);

    useEffect(() => {
        setAdminLeagues((current) => current.length ? current : readAdminLeagues());
        const saved = window.localStorage.getItem(`oviedoTenis:competitions:${jugador.id_jugador}`);
        if (saved) {
            setJoinedCompetitionIds(JSON.parse(saved) as string[]);
        }
        setProfilePhoto(jugador.foto_perfil || window.localStorage.getItem(`oviedoTenis:profilePhoto:${jugador.id_jugador}`) || '');
    }, [jugador.id_jugador]);

    const filteredPartidos = useMemo(() => {
        return partidos.filter((partido) => {
            const text = `${partido.pista_nombre} ${partido.pista_direccion} ${partido.tipo} ${partido.genero}`.toLowerCase();
            const byText = query ? text.includes(query.toLowerCase()) : true;
            const byDate = filterDate ? partido.fecha_hora.startsWith(filterDate) : true;
            return byText && byDate;
        });
    }, [partidos, query, filterDate]);

    const myMatches = uniqueMatches([
        ...historyMatches,
        ...partidos.filter((p) => p.jugadores?.some((item) => item.jugador.id_jugador === jugador.id_jugador)),
    ]);
    const featured = filteredPartidos[0];
    const competitions = useMemo(() => toPlayerCompetitions(adminLeagues, registeredPlayers), [adminLeagues, registeredPlayers]);
    const myCompetitions = competitions.filter((competition) => joinedCompetitionIds.includes(competition.id));
    const playerNextSteps = [
        {
            title: myMatches.length ? 'Tienes partidos guardados' : 'Publica o únete a un partido',
            text: myMatches.length ? `${myMatches.length} partido(s) guardados en reservas.` : 'Crea un reto o busca uno abierto para que tu agenda empiece a moverse.',
            action: myMatches.length ? 'Ver reservas' : 'Buscar partido',
            onClick: () => myMatches.length ? setProfilePanel('reservations') : setPanel('search'),
        },
        {
            title: myCompetitions.length ? 'Ya estás en liguillas' : 'Apúntate a una liguilla',
            text: myCompetitions.length ? `${myCompetitions.length} competición(es) en tu perfil.` : 'Las liguillas por nivel son la parte más fuerte para jugar de forma continua en Oviedo.',
            action: 'Ver ligas',
            onClick: () => setTab('competitions'),
        },
        {
            title: jugador.disponibilidad ? 'Disponibilidad completada' : 'Completa tu disponibilidad',
            text: jugador.disponibilidad || 'A?ade horarios preferidos para organizar mejor tus partidos.',
            action: 'Editar perfil',
            onClick: () => setProfilePanel('edit'),
        },
    ];

    const handleJoinCompetition = async (competition: Competition) => {
        const next = joinedCompetitionIds.includes(competition.id)
            ? joinedCompetitionIds
            : [...joinedCompetitionIds, competition.id];
        setJoinedCompetitionIds(next);
        window.localStorage.setItem(`oviedoTenis:competitions:${jugador.id_jugador}`, JSON.stringify(next));
        const backendSeasonId = backendSeasonIdFromLeague(competition.id);
        if (backendSeasonId) {
            try {
                await crmService.createInscripcion(jugador.id_jugador, backendSeasonId);
                const [inscripciones, partidos, temporadas] = await Promise.all([
                    crmService.getInscripcionesByTemporada(backendSeasonId),
                    crmService.getPartidosByTemporada(backendSeasonId),
                    crmService.getTemporadas(),
                ]);
                const temporada = temporadas.find((item) => item.id_temporada === backendSeasonId);
                if (temporada) {
                    setAdminLeagues((current) => current.map((league) => (
                        league.id === competition.id ? temporadaToLeague(temporada, inscripciones, partidos) : league
                    )));
                }
                addActivity(`Inscripcion en liguilla: ${competition.title}`);
                setFeedback(`Te has apuntado a ${competition.title}. Ya aparece en tus competiciones.`);
                setCompetitionTab('mine');
                return;
            } catch (error) {
                console.error(error);
            }
        }
        const leagues = readAdminLeagues();
        const updatedLeagues = leagues.map((league) => {
            if (league.id !== competition.id || league.playerIds.includes(jugador.id_jugador) || league.status !== 'inscripcion') {
                return league;
            }

            const playerIds = [...league.playerIds, jugador.id_jugador];
            return {
                ...league,
                playerIds,
                status: playerIds.length >= league.size ? 'en_juego' as const : league.status,
                matches: playerIds.length >= league.size ? generateRoundRobin(playerIds) : league.matches,
            };
        });
        writeAdminLeagues(updatedLeagues);
        setAdminLeagues(updatedLeagues);
        addActivity(`Inscripcion en liguilla: ${competition.title}`);
        setFeedback(`Te has apuntado a ${competition.title}. Ya aparece en tus competiciones.`);
        setCompetitionTab('mine');
    };

    const handleLeaveCompetition = (competition: Competition) => {
        const next = joinedCompetitionIds.filter((id) => id !== competition.id);
        setJoinedCompetitionIds(next);
        window.localStorage.setItem(`oviedoTenis:competitions:${jugador.id_jugador}`, JSON.stringify(next));
        const updatedLeagues = readAdminLeagues().map((league) => (
            league.id === competition.id && league.status === 'inscripcion'
                ? { ...league, playerIds: league.playerIds.filter((id) => id !== jugador.id_jugador) }
                : league
        ));
        writeAdminLeagues(updatedLeagues);
        setAdminLeagues(updatedLeagues);
        addActivity(`Salida de liguilla: ${competition.title}`);
        setFeedback(`Has salido de ${competition.title}.`);
    };
    const addActivity = (_text: string) => {};

    const handleProfilePhoto = (file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
            const value = String(reader.result);
            setProfilePhoto(value);
            crmService.updateJugador(jugador.id_jugador, {
                ...jugador,
                foto_perfil: value,
                notificaciones: jugador.notificaciones ?? true,
            }).catch((error) => {
                console.error(error);
                window.localStorage.setItem(`oviedoTenis:profilePhoto:${jugador.id_jugador}`, value);
            });
            void addActivity('Foto de perfil actualizada');
        };
        reader.readAsDataURL(file);
    };

    const handleRefresh = async () => {
        await loadPartidos();
        if (selected) {
            setSelected(await partidoAbiertoService.getDetalle(selected.id_partido_abierto));
        }
    };

    return (
        <div className="min-h-screen bg-[#eef2e8] text-[#111827]">
            <header className="px-4 pb-4 pt-5">
                <div className="mx-auto max-w-6xl rounded-[28px] bg-[#111827] p-5 text-white shadow-xl shadow-slate-900/15">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#d7ff42]">OviedoTenis player hub</p>
                            <h1 className="mt-3 text-2xl font-black leading-tight sm:text-3xl">Hola, {jugador.nombre}. Prepara tu siguiente partido.</h1>
                        </div>
                        <button onClick={() => setTab('profile')} className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white/10">
                            {profilePhoto ? <img src={profilePhoto} alt="Perfil" className="h-full w-full object-cover" /> : <UserCircle className="h-7 w-7" />}
                        </button>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-2">
                        <ScoreTile label="Nivel" value={jugador.nivel} />
                        <ScoreTile label="Abiertos" value={String(partidos.length)} />
                        <ScoreTile label="Mios" value={String(myMatches.length)} />
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 pb-28">
                {tab === 'home' && (
                    <div className="space-y-6">
                        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <ActionCard icon={<Calendar />} title="Reservar pista" text="Consulta huecos rapidos" onClick={() => setPanel('reserve')} />
                            <ActionCard icon={<Trophy />} title="Liguillas" text="Compite por grupos" onClick={() => setTab('competitions')} />
                            <ActionCard icon={<Swords />} title="Crear reto" text="Abre partido nuevo" onClick={() => setShowCreate(true)} highlight />
                            <ActionCard icon={<Compass />} title="Explorar" text="Filtra partidos abiertos" onClick={() => setPanel('search')} />
                        </section>

                        <section className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-[#456000]">Siguiente paso</p>
                                    <h2 className="mt-2 text-2xl font-black">Tu panel de jugador</h2>
                                </div>
                                <p className="text-sm font-semibold text-slate-500">Reservas, liguillas y perfil quedan visibles desde tu cuenta.</p>
                            </div>
                            <div className="mt-5 grid gap-3 lg:grid-cols-3">
                                {playerNextSteps.map((step) => (
                                    <button key={step.title} onClick={step.onClick} className="rounded-3xl bg-[#eef2e8] p-4 text-left transition hover:-translate-y-0.5 hover:bg-[#e4eadc]">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#456000]">
                                            <Info className="h-5 w-5" />
                                        </span>
                                        <h3 className="mt-4 font-black">{step.title}</h3>
                                        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-6 text-slate-600">{step.text}</p>
                                        <p className="mt-4 text-xs font-black uppercase tracking-wider text-[#456000]">{step.action}</p>
                                    </button>
                                ))}
                            </div>
                        </section>

                        {feedback && (
                            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-black text-emerald-800">
                                {feedback}
                            </div>
                        )}

                        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                            <div className="overflow-hidden rounded-[28px] bg-white shadow-sm ring-1 ring-black/5">
                                <div className="relative min-h-[240px] sm:min-h-72">
                                    <img src="/images/find-rival.jpg" alt="Buscar rival" className="absolute inset-0 h-full w-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/95 via-[#111827]/60 to-transparent" />
                                    <div className="relative flex min-h-[240px] flex-col justify-end p-5 text-white sm:min-h-72 sm:p-6">
                                        <span className="mb-3 w-fit rounded-full bg-[#d7ff42] px-3 py-1 text-xs font-black uppercase text-[#111827]">
                                            Ruta recomendada
                                        </span>
                                        <h2 className="max-w-md text-3xl font-black leading-none sm:text-4xl">Encuentra rival compatible esta semana</h2>
                                        <button onClick={() => setPanel('search')} className="mt-5 w-fit rounded-2xl bg-white px-5 py-3 text-sm font-black text-[#111827]">
                                            Buscar ahora
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-black">Agenda breve</h2>
                                    <Clock className="h-5 w-5 text-slate-400" />
                                </div>
                                <div className="mt-4 space-y-3">
                                    {featured ? (
                                        <button onClick={() => setSelected(featured)} className="w-full rounded-2xl bg-[#eef2e8] p-4 text-left">
                                            <p className="text-xs font-black uppercase text-slate-500">{formatDate(featured.fecha_hora)}</p>
                                            <h3 className="mt-1 font-black">{featured.pista_nombre || 'Pista por acordar'}</h3>
                                            <p className="mt-1 text-sm font-semibold text-slate-500">{featured.plazas_totales - featured.plazas_ocupadas} plazas libres</p>
                                        </button>
                                    ) : (
                                        <p className="rounded-2xl bg-[#eef2e8] p-4 text-sm font-semibold text-slate-500">No hay partidos abiertos ahora mismo.</p>
                                    )}

                                    <button onClick={() => setShowCreate(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] py-4 font-black text-white">
                                        <Plus className="h-5 w-5" /> Publicar partido
                                    </button>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-xl font-black">Partidos abiertos</h2>
                                <button onClick={() => setTab('matches')} className="text-sm font-black text-[#456000]">Ver todos</button>
                            </div>
                            <MatchList loading={loading} partidos={filteredPartidos.slice(0, 3)} onOpen={setSelected} />
                        </section>

                        <section className="rounded-[28px] bg-[#111827] p-5 text-white shadow-sm">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.22em] text-[#d7ff42]">Nuevo en Oviedo</p>
                                    <h2 className="mt-2 text-2xl font-black">Liguillas por nivel</h2>
                                    <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-white/65">
                                        Apuntate a una fase, juega contra gente parecida y confirma resultados entre rivales.
                                    </p>
                                </div>
                                <button onClick={() => setTab('competitions')} className="rounded-2xl bg-[#d7ff42] px-5 py-3 font-black text-[#111827]">
                                    Ver competiciones
                                </button>
                            </div>
                        </section>
                    </div>
                )}

                {tab === 'matches' && (
                    <div className="space-y-4">
                        <SearchPanel query={query} filterDate={filterDate} onQuery={setQuery} onDate={setFilterDate} />
                        <MatchList loading={loading} partidos={filteredPartidos} onOpen={setSelected} />
                    </div>
                )}

                {tab === 'competitions' && (
                    <CompetitionsView
                        activeTab={competitionTab}
                        onTab={setCompetitionTab}
                        competitions={competitions}
                        myCompetitions={myCompetitions}
                        joinedCompetitionIds={joinedCompetitionIds}
                        onOpen={setSelectedCompetition}
                        onJoin={handleJoinCompetition}
                    />
                )}

                {tab === 'profile' && (
                    <div className="space-y-7 rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-black/5">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#456000]">Perfil jugador</p>
                                <h2 className="mt-3 text-3xl font-black">{jugador.nombre} {jugador.apellidos}</h2>
                                <p className="mt-1 font-semibold text-slate-500">{jugador.email}</p>
                            </div>
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-lg font-black text-slate-700">
                                {profilePhoto ? <img src={profilePhoto} alt="Perfil" className="h-full w-full object-cover" /> : `${jugador.nombre[0]}${jugador.apellidos[0]}`}
                            </div>
                        </div>

                        <div className="grid gap-7 lg:grid-cols-3">
                            <SettingsSection title="Tu cuenta">
                                <SettingsRow icon={<User />} label="Editar perfil" onClick={() => setProfilePanel('edit')} />
                                <SettingsRow icon={<Calendar />} label="Reservas" onClick={() => setProfilePanel('reservations')} />
                                <SettingsRow icon={<CreditCard />} label="Metodos de pago" onClick={() => setProfilePanel('payments')} />
                                <SettingsRow icon={<Settings />} label="Configuracion" onClick={() => setProfilePanel('settings')} />
                            </SettingsSection>

                            <SettingsSection title="Soporte">
                                <SettingsRow icon={<HelpCircle />} label="Ayuda" onClick={() => setProfilePanel('help')} />
                                <SettingsRow icon={<Info />} label="Como funciona OviedoTenis" onClick={() => setProfilePanel('how')} />
                            </SettingsSection>

                            <SettingsSection title="Informacion legal">
                                <SettingsRow icon={<FileText />} label="Terminos de uso" onClick={() => setProfilePanel('terms')} />
                                <SettingsRow icon={<Shield />} label="Politica de privacidad" onClick={() => setProfilePanel('privacy')} />
                                <SettingsRow icon={<Cookie />} label="Politica de cookies" onClick={() => setProfilePanel('cookies')} />
                            </SettingsSection>
                        </div>

                        <button onClick={onLogout} className="flex w-full items-center justify-center gap-3 rounded-xl border border-red-100 px-5 py-4 text-center font-black text-red-600 hover:bg-red-50">
                            <LogOut className="h-5 w-5" /> Cerrar sesion
                        </button>

                        <div className="space-y-3 pt-4 text-right">
                            <p className="text-xs font-semibold text-slate-500">Descarga la app</p>
                            <div className="flex justify-end gap-2">
                                <span className="rounded-lg bg-black px-4 py-2 text-xs font-black text-white">App Store</span>
                                <span className="rounded-lg bg-black px-4 py-2 text-xs font-black text-white">Google Play</span>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/10 bg-white/95 px-5 py-3 backdrop-blur">
                <div className="mx-auto grid max-w-xl grid-cols-4">
                    <TabButton active={tab === 'home'} icon={<Home />} label="Inicio" onClick={() => setTab('home')} />
                    <TabButton active={tab === 'matches'} icon={<Swords />} label="Partidos" onClick={() => setTab('matches')} />
                    <TabButton active={tab === 'competitions'} icon={<Trophy />} label="Ligas" onClick={() => setTab('competitions')} />
                    <TabButton active={tab === 'profile'} icon={<UserCircle />} label="Perfil" onClick={() => setTab('profile')} />
                </div>
            </nav>

            {panel && (
                <SidePanel title={panelTitle(panel)} onClose={() => setPanel(null)}>
                    {panel === 'reserve' && (
                        <div className="space-y-3">
                            <p className="rounded-2xl bg-[#eef2e8] p-4 text-sm font-semibold leading-6 text-slate-600">
                                Listado orientativo de pistas en Oviedo. De momento OviedoTenis no gestiona reservas ni horarios con estos centros.
                            </p>
                            {courts.map((court) => (
                                <div key={court.name} className="rounded-3xl border border-slate-200 bg-white p-3">
                                    <img src={court.image} alt={court.name} className="h-32 w-full rounded-2xl object-cover" />
                                    <h3 className="mt-3 font-black">{court.name}</h3>
                                    <p className="text-sm font-semibold text-slate-500">{court.zone}</p>
                                    <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">
                                        Puedes usar esta pista como referencia al publicar un partido y acordar la reserva por WhatsApp con el resto de jugadores.
                                    </p>
                                    <a
                                        href={court.bookingUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-3 flex w-full items-center justify-center rounded-2xl bg-[#111827] px-4 py-3 text-sm font-black text-white hover:bg-[#23313f]"
                                    >
                                        Reservar en web oficial
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}

                    {panel === 'learn' && (
                        <div className="space-y-3">
                            {classes.map((item) => (
                                <button key={item.title} onClick={() => setFeedback(`Te has apuntado a ${item.title}.`)} className="w-full rounded-3xl border border-slate-200 bg-white p-4 text-left">
                                    <p className="text-xs font-black uppercase text-[#456000]">{item.when}</p>
                                    <h3 className="mt-1 font-black">{item.title}</h3>
                                    <p className="mt-1 text-sm font-semibold text-slate-500">{item.coach} - {item.level}</p>
                                </button>
                            ))}
                        </div>
                    )}

                    {panel === 'search' && (
                        <div className="space-y-4">
                            <SearchPanel query={query} filterDate={filterDate} onQuery={setQuery} onDate={setFilterDate} />
                            <MatchList loading={false} partidos={filteredPartidos} onOpen={(partido) => {
                                setPanel(null);
                                setSelected(partido);
                            }} />
                        </div>
                    )}
                </SidePanel>
            )}

            {profilePanel && (
                <SidePanel title={profilePanelTitle(profilePanel)} onClose={() => setProfilePanel(null)}>
                    <ProfilePanelContent
                        panel={profilePanel}
                        jugador={jugador}
                        myMatches={myMatches}
                        myCompetitions={myCompetitions}
                        profilePhoto={profilePhoto}
                        onPhotoChange={handleProfilePhoto}
                        onProfileSave={async (updates) => {
                            await crmService.updateJugador(jugador.id_jugador, { ...jugador, ...updates });
                            void addActivity('Perfil actualizado');
                        }}
                    />
                </SidePanel>
            )}

            {showCreate && (
                <CrearPartidoModal
                    jugador={jugador}
                    onClose={() => setShowCreate(false)}
                    onSuccess={async () => {
                        setShowCreate(false);
                        await loadPartidos();
                        addActivity('Partido abierto publicado');
                    }}
                />
            )}

            {selected && (
                <DetallePartidoModal
                    partido={selected}
                    jugador={jugador}
                    onClose={() => setSelected(null)}
                    onSuccess={handleRefresh}
                />
            )}

            {selectedCompetition && (
                <CompetitionDetail
                    competition={selectedCompetition}
                    jugador={jugador}
                    joined={joinedCompetitionIds.includes(selectedCompetition.id)}
                    onClose={() => setSelectedCompetition(null)}
                    onJoin={() => handleJoinCompetition(selectedCompetition)}
                    onLeave={() => handleLeaveCompetition(selectedCompetition)}
                />
            )}
        </div>
    );
}

function CompetitionsView({
    activeTab,
    onTab,
    competitions,
    myCompetitions,
    joinedCompetitionIds,
    onOpen,
    onJoin,
}: {
    activeTab: CompetitionTab;
    onTab: (tab: CompetitionTab) => void;
    competitions: Competition[];
    myCompetitions: Competition[];
    joinedCompetitionIds: string[];
    onOpen: (competition: Competition) => void;
    onJoin: (competition: Competition) => void;
}) {
    const list = activeTab === 'mine' ? myCompetitions : competitions;

    return (
        <div className="space-y-5">
            <section className="overflow-hidden rounded-[28px] bg-[#111827] shadow-xl shadow-slate-900/10">
                <div className="relative min-h-52">
                    <img src="/images/nole.jpg" alt="Competicion de tenis" className="absolute inset-0 h-full w-full object-cover opacity-55" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#111827] via-[#111827]/85 to-[#111827]/30" />
                    <div className="relative p-6 text-white">
                        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#d7ff42]">Competiciones</p>
                        <h2 className="mt-3 max-w-2xl text-4xl font-black leading-none">Liguillas locales para jugar mas y mejor</h2>
                        <p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-white/70">
                            Fases por nivel, clasificacion visible y partidos acordados entre jugadores. Pensado para Oviedo, sin depender de reservas cerradas con clubes.
                        </p>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-2 rounded-[22px] bg-white p-1 shadow-sm ring-1 ring-black/5">
                <button onClick={() => onTab('available')} className={`rounded-[18px] py-3 font-black ${activeTab === 'available' ? 'bg-[#111827] text-white' : 'text-slate-500'}`}>
                    Disponibles
                </button>
                <button onClick={() => onTab('mine')} className={`rounded-[18px] py-3 font-black ${activeTab === 'mine' ? 'bg-[#111827] text-white' : 'text-slate-500'}`}>
                    Mis competiciones
                </button>
            </div>

            {activeTab === 'available' && (
                <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-900">
                    Si no activas ubicacion, mostramos competiciones de Oviedo y alrededores por defecto.
                </div>
            )}

            <div className="space-y-4">
                {list.length ? list.map((competition) => (
                    <CompetitionCard
                        key={competition.id}
                        competition={competition}
                        joined={joinedCompetitionIds.includes(competition.id)}
                        onOpen={() => onOpen(competition)}
                        onJoin={() => onJoin(competition)}
                    />
                )) : (
                    <div className="rounded-[28px] bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
                        <Trophy className="mx-auto h-10 w-10 text-slate-300" />
                        <h3 className="mt-4 text-xl font-black">Todavia no estas en ninguna liga</h3>
                        <p className="mt-2 text-sm font-semibold text-slate-500">Apuntate a una competicion disponible y aparecera aqui.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function CompetitionCard({ competition, joined, onOpen, onJoin }: { competition: Competition; joined: boolean; onOpen: () => void; onJoin: () => void }) {
    const occupied = competition.players.length + (joined ? 1 : 0);

    return (
        <article className="overflow-hidden rounded-[28px] bg-white shadow-sm ring-1 ring-black/5">
            <button onClick={onOpen} className="block w-full text-left">
                <div className="grid gap-4 p-4 sm:grid-cols-[160px_1fr]">
                    <img src={competition.image} alt={competition.title} className="h-36 w-full rounded-3xl object-cover sm:h-full" />
                    <div>
                        <p className="text-sm font-black text-slate-500">{competition.starts}</p>
                        <h3 className="mt-1 text-2xl font-black leading-tight">{competition.title}</h3>
                        <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold text-slate-700">
                            <Pill icon={<Trophy />} text={competition.category} />
                            <Pill icon={<BarChart3 />} text={competition.level} />
                            <Pill icon={<Users />} text={competition.gender} />
                            <Pill icon={<Clock />} text={competition.duration} />
                        </div>
                        <div className="mt-4 flex items-center gap-3">
                            <AvatarStack players={competition.players} joined={joined} />
                            <span className="text-sm font-bold text-slate-500">{occupied}/{competition.capacity} jugadores</span>
                        </div>
                    </div>
                </div>
            </button>
            <div className="grid border-t border-slate-100 sm:grid-cols-[1fr_220px]">
                <button onClick={onOpen} className="flex items-center gap-3 p-4 text-left hover:bg-slate-50">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef2e8] font-black text-[#456000]">OT</span>
                    <span>
                        <span className="block font-black">{competition.club}</span>
                        <span className="text-sm font-semibold text-slate-500">{competition.zone}</span>
                    </span>
                </button>
                <button onClick={joined ? onOpen : onJoin} className={`m-4 rounded-2xl px-5 py-3 font-black ${joined ? 'bg-[#eef2e8] text-[#456000]' : 'bg-[#d7ff42] text-[#111827]'}`}>
                    {joined ? 'Ver mi liga' : 'Apuntarme'}
                </button>
            </div>
        </article>
    );
}

function CompetitionDetail({
    competition,
    jugador,
    joined,
    onClose,
    onJoin,
    onLeave,
}: {
    competition: Competition;
    jugador: Jugador;
    joined: boolean;
    onClose: () => void;
    onJoin: () => void;
    onLeave: () => void;
}) {
    const players = joined
        ? [{ name: `${jugador.nombre} ${jugador.apellidos}`, avatar: `${jugador.nombre[0]}${jugador.apellidos[0]}`, points: 0, played: 0, wins: 0 }, ...competition.players]
        : competition.players;
    const [detailTab, setDetailTab] = useState<'info' | 'ranking' | 'matches'>('info');

    return (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-white animate-fadeIn">
            <div className="relative h-56 overflow-hidden sm:h-64">
                <img src={competition.image} alt={competition.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-[#111827]/85" />
                <button onClick={onClose} className="absolute left-5 top-5 rounded-full bg-white/90 p-3 text-[#111827] shadow-lg">
                    <ArrowLeft className="h-5 w-5" />
                </button>
            </div>

            <main className="mx-auto -mt-12 max-w-4xl px-0 pb-32 sm:px-4">
                <section className="rounded-t-[28px] bg-white p-4 text-center shadow-xl ring-1 ring-black/5 sm:rounded-t-[32px] sm:p-6">
                    <div className="mx-auto -mt-16 flex h-24 w-24 items-center justify-center rounded-[28px] border-4 border-white bg-[#d7ff42] text-[#111827] shadow-lg">
                        <Trophy className="h-12 w-12" />
                    </div>
                    <p className="mt-4 text-sm font-black text-slate-500">{competition.duration} · inicio {competition.starts}</p>
                    <h2 className="mx-auto mt-2 max-w-3xl text-2xl font-black leading-tight sm:text-4xl">{competition.title}</h2>
                    <p className="mt-2 text-base font-semibold text-slate-500 sm:text-lg">{competition.club}</p>

                    <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
                        <MiniStat label="Nivel" value={competition.level} />
                        <MiniStat label="Jugadores" value={`${players.length}/${competition.capacity}`} />
                        <MiniStat label="Formato" value={competition.category} />
                    </div>
                </section>

                <div className="sticky top-0 z-10 grid grid-cols-3 border-b border-slate-200 bg-white">
                    <DetailTab active={detailTab === 'info'} label="Info" onClick={() => setDetailTab('info')} />
                    <DetailTab active={detailTab === 'ranking'} label="Clasificacion" onClick={() => setDetailTab('ranking')} />
                    <DetailTab active={detailTab === 'matches'} label="Partidos" onClick={() => setDetailTab('matches')} />
                </div>

                {detailTab === 'info' && (
                    <div className="space-y-6 bg-white p-4 sm:p-6">
                        <section>
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black">Jugadores apuntados</h3>
                                <span className="text-sm font-black text-[#456000]">{players.length}/{competition.capacity}</span>
                            </div>
                            <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
                                {players.slice(0, 8).map((player) => (
                                    <div key={player.name} className="w-24 shrink-0 text-center">
                                        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#111827] text-sm font-black text-white">{player.avatar}</span>
                                        <p className="mt-2 truncate font-bold">{player.name.split(' ')[0]}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                <span className="block h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, (players.length / competition.capacity) * 100)}%` }} />
                            </div>
                        </section>

                        <section>
                            <h3 className="text-2xl font-black">Descripción</h3>
                            <div className="mt-4 space-y-4 text-lg font-semibold text-slate-700">
                                <InfoLine icon={<Trophy />} text={`Tenis · ${competition.format}`} />
                                <InfoLine icon={<BarChart3 />} text={`Nivel ${competition.level}`} />
                                <InfoLine icon={<Users />} text={competition.gender} />
                                <InfoLine icon={<Calendar />} text={`Último día de registro · ${competition.registrationDeadline}`} />
                                <InfoLine icon={<Clock />} text={`Duración · ${competition.duration}`} />
                            </div>
                            <p className="mt-6 text-base font-semibold leading-7 text-slate-600">{competition.description}</p>
                        </section>

                        <section className="grid gap-3 sm:grid-cols-2">
                            <InfoCard text={`Horario: ${competition.schedule}`} />
                            <InfoCard text={`Premio: ${competition.prize}`} />
                            <InfoCard text={`Regalo de bienvenida: ${competition.welcomeGift}`} />
                <InfoCard text={`Club: ${competition.club} · ${competition.zone}`} />
                        </section>
                    </div>
                )}

                {detailTab === 'ranking' && <RankingTable players={players} />}
                {detailTab === 'matches' && <CompetitionMatches matches={competition.matches} />}
            </main>

            <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-black/10 bg-white/95 p-4 backdrop-blur">
                <div className="mx-auto flex max-w-3xl gap-3">
                    {joined && (
                        <button onClick={onLeave} className="flex-1 rounded-2xl bg-slate-100 py-4 font-black text-slate-700 hover:bg-slate-200">
                            Salir
                        </button>
                    )}
                    <button onClick={joined ? onClose : onJoin} className="flex-[2] rounded-2xl bg-[#111827] py-4 font-black text-white hover:bg-[#243244]">
                    {joined ? 'Gestionar mi competición' : 'Apuntarme a la liguilla'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function RankingTable({ players }: { players: CompetitionPlayer[] }) {
    const sorted = [...players].sort((a, b) => b.points - a.points || b.wins - a.wins);

    return (
        <section className="bg-white p-6">
            <h3 className="text-2xl font-black">Clasificacion</h3>
            <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200">
                {sorted.map((player, index) => (
                    <div key={player.name} className="grid grid-cols-[44px_1fr_64px_64px] items-center gap-3 border-b border-slate-100 p-4 last:border-b-0">
                        <span className="text-xl font-black text-slate-400">{index + 1}</span>
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111827] text-xs font-black text-white">{player.avatar}</span>
                            <div>
                                <p className="font-black">{player.name}</p>
                                <p className="text-xs font-bold text-slate-500">{player.wins} victorias</p>
                            </div>
                        </div>
                        <MiniStat label="PJ" value={String(player.played)} />
                        <MiniStat label="Pts" value={String(player.points)} />
                    </div>
                ))}
            </div>
            <div className="mt-5 rounded-3xl bg-[#eef2e8] p-4 text-sm font-semibold text-slate-600">
                Sistema inicial: victoria 3 puntos, resultado confirmado por ambos jugadores para cerrar marcador.
            </div>
        </section>
    );
}

function CompetitionMatches({ matches }: { matches: CompetitionMatch[] }) {
    return (
        <section className="space-y-3 bg-white p-6">
            <h3 className="text-2xl font-black">Partidos de la fase</h3>
            {matches.map((match) => (
                <div key={`${match.round}-${match.local}-${match.visitor}`} className="rounded-3xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-black uppercase text-[#456000]">{match.round}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${match.status === 'jugado' ? 'bg-emerald-50 text-emerald-700' : match.status === 'propuesto' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                            {match.status}
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                        <p className="font-black">{match.local}</p>
                        <span className="rounded-2xl bg-[#111827] px-4 py-2 font-black text-white">{match.score || 'vs'}</span>
                        <p className="font-black">{match.visitor}</p>
                    </div>
                </div>
            ))}
        </section>
    );
}

function Pill({ icon, text }: { icon: React.ReactNode; text: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2e8] px-3 py-1.5">
            <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>
            {text}
        </span>
    );
}

function AvatarStack({ players, joined }: { players: CompetitionPlayer[]; joined: boolean }) {
    return (
        <div className="flex -space-x-2">
            {players.slice(0, 3).map((player) => (
                <span key={player.name} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#111827] text-[10px] font-black text-white">
                    {player.avatar}
                </span>
            ))}
            {joined && <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#d7ff42] text-sm font-black text-[#111827]">Tú</span>}
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-white text-sm font-black text-blue-600 shadow-sm">+</span>
        </div>
    );
}

function DetailTab({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className={`border-b-2 py-4 text-sm font-black ${active ? 'border-[#111827] text-[#111827]' : 'border-transparent text-slate-400'}`}>
            {label}
        </button>
    );
}

function MiniStat({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-lg font-black">{value}</p>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p>
        </div>
    );
}

function InfoLine({ icon, text }: { icon: React.ReactNode; text: string }) {
    return (
        <p className="flex items-center gap-3">
            <span className="text-[#111827] [&>svg]:h-6 [&>svg]:w-6">{icon}</span>
            {text}
        </p>
    );
}

function ActionCard({ icon, title, text, onClick, highlight = false }: { icon: React.ReactNode; title: string; text: string; onClick: () => void; highlight?: boolean }) {
    return (
        <button onClick={onClick} className={`rounded-[24px] p-5 text-left shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 ${highlight ? 'bg-[#d7ff42]' : 'bg-white'}`}>
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${highlight ? 'bg-[#111827] text-white' : 'bg-[#eef2e8] text-[#111827]'}`}>
                {icon}
            </span>
            <h3 className="mt-5 text-lg font-black">{title}</h3>
            <p className="mt-1 text-sm font-semibold text-slate-500">{text}</p>
        </button>
    );
}

function ScoreTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-lg font-black capitalize">{value}</p>
            <p className="text-[10px] font-black uppercase tracking-wider text-white/50">{label}</p>
        </div>
    );
}

function MatchList({ loading, partidos, onOpen }: { loading: boolean; partidos: PartidoAbierto[]; onOpen: (partido: PartidoAbierto) => void }) {
    if (loading) {
        return <div className="mt-4 rounded-2xl bg-[#eef2e8] p-6 text-center font-semibold text-slate-500">Cargando partidos...</div>;
    }

    if (!partidos.length) {
        return <div className="mt-4 rounded-2xl bg-[#eef2e8] p-6 text-center font-semibold text-slate-500">No hay partidos con estos filtros.</div>;
    }

    return (
        <div className="mt-4 space-y-3">
            {partidos.map((partido) => (
                <PartidoCard key={partido.id_partido_abierto} partido={partido} onOpen={onOpen} />
            ))}
        </div>
    );
}

function SearchPanel({ query, filterDate, onQuery, onDate }: { query: string; filterDate: string; onQuery: (value: string) => void; onDate: (value: string) => void }) {
    return (
        <div className="grid gap-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5 sm:grid-cols-[1fr_auto]">
            <label className="flex items-center gap-2 rounded-2xl bg-[#eef2e8] px-4 py-3">
                <Search className="h-5 w-5 text-slate-400" />
                <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Pista, zona, tipo..." className="w-full bg-transparent text-sm font-semibold outline-none" />
            </label>
            <label className="flex items-center gap-2 rounded-2xl bg-[#eef2e8] px-4 py-3">
                <Calendar className="h-5 w-5 text-slate-400" />
                <input type="date" value={filterDate} onChange={(event) => onDate(event.target.value)} className="bg-transparent text-sm font-semibold outline-none" />
            </label>
        </div>
    );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section>
            <h3 className="mb-3 text-xl font-black">{title}</h3>
            <div className="space-y-2">{children}</div>
        </section>
    );
}

function SettingsRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left font-black hover:bg-slate-50">
            <span className="text-[#111827] [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
            <span className="flex-1">{label}</span>
            <ChevronRight className="h-5 w-5 text-slate-700" />
        </button>
    );
}

function TabButton({ active, icon, label, onClick }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className={`flex flex-col items-center gap-1 text-xs font-black ${active ? 'text-[#456000]' : 'text-slate-400'}`}>
            <span className="[&>svg]:h-7 [&>svg]:w-7">{icon}</span>
            {label}
        </button>
    );
}

function SidePanel({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-[70] bg-slate-950/45 p-0 backdrop-blur-sm sm:p-4">
            <div className="ml-auto flex h-full w-full max-w-xl flex-col rounded-none bg-[#f8faf4] p-4 shadow-2xl sm:rounded-[28px] sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-black sm:text-2xl">{title}</h2>
                    <button onClick={onClose} className="rounded-full bg-white px-4 py-2 text-sm font-black text-slate-700">Cerrar</button>
                </div>
                <div className="overflow-y-auto pb-4">{children}</div>
            </div>
        </div>
    );
}

function panelTitle(panel: Exclude<Panel, null>) {
    const titles = {
        reserve: 'Huecos de pista',
        learn: 'Entrenamientos',
        search: 'Explorar partidos',
    };
    return titles[panel];
}

function profilePanelTitle(panel: Exclude<ProfilePanel, null>) {
    const titles = {
        edit: 'Editar perfil',
        reservations: 'Reservas',
        payments: 'Metodos de pago',
        settings: 'Configuracion',
        help: 'Ayuda',
        how: 'Como funciona OviedoTenis',
        terms: 'Terminos de uso',
        privacy: 'Politica de privacidad',
        cookies: 'Politica de cookies',
    };
    return titles[panel];
}

function ProfilePanelContent({
    panel,
    jugador,
    myMatches,
    myCompetitions,
    profilePhoto,
    onPhotoChange,
    onProfileSave,
}: {
    panel: Exclude<ProfilePanel, null>;
    jugador: Jugador;
    myMatches: PartidoAbierto[];
    myCompetitions: Competition[];
    profilePhoto: string;
    onPhotoChange: (file: File) => void;
    onProfileSave: (updates: Partial<Jugador>) => Promise<void>;
}) {
    const [profileDraft, setProfileDraft] = useState({
        mano_dominante: jugador.mano_dominante || '',
        disponibilidad: jugador.disponibilidad || '',
        preferencias_pista: jugador.preferencias_pista || '',
        notificaciones: jugador.notificaciones ?? true,
    });
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileFeedback, setProfileFeedback] = useState('');
    const profileFeedbackIsError = profileFeedback.startsWith('No ') || profileFeedback.startsWith('Tu sesion') || profileFeedback.startsWith('El servidor');

    if (panel === 'edit') {
        return (
            <div className="space-y-3">
                <div className="rounded-3xl bg-white p-4 text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-2xl font-black text-slate-700">
                        {profilePhoto ? <img src={profilePhoto} alt="Perfil" className="h-full w-full object-cover" /> : `${jugador.nombre[0]}${jugador.apellidos[0]}`}
                    </div>
                    <label className="mt-4 inline-flex cursor-pointer rounded-2xl bg-[#111827] px-5 py-3 text-sm font-black text-white">
                        Cambiar foto
                        <input type="file" accept="image/*" className="hidden" onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) onPhotoChange(file);
                        }} />
                    </label>
                </div>
                <ReadOnlyField label="Nombre" value={`${jugador.nombre} ${jugador.apellidos}`} />
                <ReadOnlyField label="Email" value={jugador.email} />
                <ReadOnlyField label="Telefono" value={jugador.telefono || 'Sin telefono'} />
                <ReadOnlyField label="Nivel" value={jugador.nivel} />
                <label className="block space-y-1.5">
                    <span className="text-xs font-black uppercase text-slate-500">Mano dominante</span>
                    <select value={profileDraft.mano_dominante} onChange={(event) => setProfileDraft({ ...profileDraft, mano_dominante: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700">
                        <option value="">Sin indicar</option>
                        <option value="derecha">Derecha</option>
                        <option value="izquierda">Izquierda</option>
                        <option value="ambas">Ambas</option>
                    </select>
                </label>
                <EditableField label="Disponibilidad" value={profileDraft.disponibilidad} onChange={(value) => setProfileDraft({ ...profileDraft, disponibilidad: value })} placeholder="Ej: tardes entre semana" />
                <EditableField label="Preferencias de pista" value={profileDraft.preferencias_pista} onChange={(value) => setProfileDraft({ ...profileDraft, preferencias_pista: value })} placeholder="Ej: Parque del Oeste, exterior" />
                <label className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold">
                    <input type="checkbox" checked={profileDraft.notificaciones} onChange={(event) => setProfileDraft({ ...profileDraft, notificaciones: event.target.checked })} />
                    Recibir notificaciones
                </label>
                {profileFeedback && (
                    <p className={`rounded-2xl p-4 text-sm font-black ${profileFeedbackIsError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {profileFeedback}
                    </p>
                )}
                <button
                    disabled={savingProfile}
                    onClick={async () => {
                        setSavingProfile(true);
                        try {
                            await onProfileSave(profileDraft);
                            setProfileFeedback('Perfil guardado en backend.');
                        } catch (error) {
                            setProfileFeedback(humanizeError(error, 'No se pudo guardar el perfil.'));
                        } finally {
                            setSavingProfile(false);
                        }
                    }}
                    className="w-full rounded-2xl bg-[#111827] px-5 py-3 text-sm font-black text-white disabled:opacity-60"
                >
                    Guardar perfil
                </button>
                <p className="rounded-2xl bg-[#eef2e8] p-4 text-sm font-semibold text-slate-600">
                    Los cambios se guardan en backend y quedan disponibles en tu perfil.
                </p>
            </div>
        );
    }

    if (panel === 'reservations') {
        return (
            <div className="space-y-3">
                <h3 className="text-lg font-black">Partidos y reservas</h3>
                {myMatches.length ? myMatches.map((match) => (
                    <div key={match.id_partido_abierto} className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-black uppercase text-[#456000]">{formatDate(match.fecha_hora)}</p>
                        <h3 className="mt-1 font-black">{match.pista_nombre || 'Pista por acordar'}</h3>
                        <p className="mt-1 text-sm font-semibold text-slate-500">{match.estado} · {match.plazas_ocupadas}/{match.plazas_totales} jugadores</p>
                    </div>
                )) : (
                    <p className="rounded-2xl bg-white p-4 font-semibold text-slate-500">Todavia no tienes reservas o partidos apuntados.</p>
                )}
                <h3 className="pt-3 text-lg font-black">Liguillas</h3>
                {myCompetitions.length ? myCompetitions.map((competition) => (
                    <div key={competition.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-black uppercase text-[#456000]">{competition.category}</p>
                        <h3 className="mt-1 font-black">{competition.title}</h3>
                        <p className="mt-1 text-sm font-semibold text-slate-500">{competition.club} · {competition.players.length}/{competition.capacity} jugadores</p>
                    </div>
                )) : (
                    <p className="rounded-2xl bg-white p-4 font-semibold text-slate-500">No estas apuntado a ninguna liguilla.</p>
                )}
            </div>
        );
    }

    if (panel === 'payments') {
        return <InfoCard text="No hay metodos de pago guardados. OviedoTenis todavia no procesa pagos dentro de la app." />;
    }

    if (panel === 'settings') {
        return (
            <div className="space-y-3">
                <ToggleRow icon={<Bell />} label="Notificaciones de partidos" enabled />
                <ToggleRow icon={<MapPin />} label="Sugerencias por zona" enabled />
                <ToggleRow icon={<Shield />} label="Perfil visible en comunidad" enabled />
            </div>
        );
    }

    if (panel === 'help') {
        return <InfoCard text="Para soporte, contacta con la organizacion de la liga. Pronto anadiremos chat de soporte y preguntas frecuentes." />;
    }

    if (panel === 'how') {
        return <InfoCard text="Crea o busca un partido, elige pista y hora, otros jugadores se apuntan y despues el creador puede marcarlo como jugado." />;
    }

    if (panel === 'terms') {
        return <InfoCard text="Usa OviedoTenis con respeto, datos reales y cumpliendo las normas de cada pista o club." />;
    }

    if (panel === 'privacy') {
        return <InfoCard text="Tus datos se usan para gestionar partidos, rankings y contacto entre jugadores. No compartimos datos fuera de la organizacion." />;
    }

    return <InfoCard text="Usamos cookies tecnicas necesarias para que la aplicacion funcione correctamente." />;
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-xs font-black uppercase text-slate-500">{label}</span>
            <input readOnly value={value} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700" />
        </label>
    );
}

function EditableField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-xs font-black uppercase text-slate-500">{label}</span>
            <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 outline-none focus:border-[#014390]" />
        </label>
    );
}

function ToggleRow({ icon, label, enabled }: { icon: React.ReactNode; label: string; enabled: boolean }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-[#456000]">{icon}</span>
            <span className="flex-1 font-black">{label}</span>
            <span className={`h-7 w-12 rounded-full p-1 ${enabled ? 'bg-[#d7ff42]' : 'bg-slate-200'}`}>
                <span className={`block h-5 w-5 rounded-full bg-white shadow ${enabled ? 'ml-5' : ''}`} />
            </span>
        </div>
    );
}

function InfoCard({ text }: { text: string }) {
    return <p className="rounded-2xl bg-white p-5 text-sm font-semibold leading-6 text-slate-600">{text}</p>;
}

function formatDate(value: string) {
    const date = new Date(value);
    return `${date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} · ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
}

function uniqueMatches(matches: PartidoAbierto[]) {
    const seen = new Set<number>();
    return matches.filter((match) => {
        if (seen.has(match.id_partido_abierto)) return false;
        seen.add(match.id_partido_abierto);
        return true;
    });
}
