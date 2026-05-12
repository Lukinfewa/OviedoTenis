import { useState } from 'react';
import { Calendar, Clock, MapPin, MessageCircle, Plus, Share2, Trophy, Users, X } from 'lucide-react';
import { humanizeError, partidoAbiertoService } from '../services/api';
import type { Jugador, PartidoAbierto } from '../types';

interface Props {
    partido: PartidoAbierto;
    jugador: Jugador;
    onClose: () => void;
    onSuccess: () => void;
}

export default function DetallePartidoModal({ partido, jugador, onClose, onSuccess }: Props) {
    const fecha = new Date(partido.fecha_hora);
    const plazas = Array.from({ length: partido.plazas_totales });
    const isParticipant = partido.jugadores?.some((item) => item.jugador.id_jugador === jugador.id_jugador) ?? false;
    const isCreator = partido.creador.id_jugador === jugador.id_jugador;
    const [showResultForm, setShowResultForm] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [setsCreador, setSetsCreador] = useState(partido.sets_creador ?? 2);
    const [setsRival, setSetsRival] = useState(partido.sets_rival ?? 0);
    const [resultError, setResultError] = useState('');
    const [actionError, setActionError] = useState('');
    const shareText = `Partido de tenis en ${partido.pista_nombre || 'Oviedo'} el ${fecha.toLocaleString('es-ES')}`;

    const handleJoin = async () => {
        setActionError('');
        try {
            await partidoAbiertoService.unirse(partido.id_partido_abierto, jugador.id_jugador);
            onSuccess();
        } catch (error) {
            setActionError(humanizeError(error, 'No se pudo unir al partido.'));
        }
    };

    const handleLeave = async () => {
        setActionError('');
        try {
            await partidoAbiertoService.abandonar(partido.id_partido_abierto, jugador.id_jugador);
            onSuccess();
        } catch (error) {
            setActionError(humanizeError(error, 'No se pudo abandonar el partido.'));
        }
    };

    const handleCancel = async () => {
        setActionError('');
        try {
            await partidoAbiertoService.cancelar(partido.id_partido_abierto, jugador.id_jugador);
            await onSuccess();
            onClose();
        } catch (error) {
            setShowCancelConfirm(false);
            setActionError(humanizeError(error, 'No se pudo cancelar el partido.'));
        }
    };

    const handlePlayed = async () => {
        setResultError('');
        try {
            await partidoAbiertoService.marcarJugado(partido.id_partido_abierto, jugador.id_jugador, setsCreador, setsRival);
            await onSuccess();
            setShowResultForm(false);
        } catch (error) {
            setResultError(humanizeError(error, 'No se pudo registrar el resultado.'));
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            await navigator.share({ title: 'OviedoTenis', text: shareText });
            return;
        }
        await navigator.clipboard.writeText(shareText);
    };

    const openWhatsapp = () => {
        if (partido.whatsapp_grupo) {
            window.open(partido.whatsapp_grupo, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-white animate-fadeIn">
            <div className="relative h-40 overflow-hidden bg-[#014390] sm:h-48">
                <img src="/images/portada-alcaraz-sinner.jpg" alt="Pista de tenis" className="h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#014390]/30 to-[#014390]/85" />
                <button onClick={onClose} className="absolute left-5 top-5 rounded-full bg-white p-3 text-slate-900 shadow-lg">
                    <X className="h-5 w-5" />
                </button>
                <button onClick={handleShare} className="absolute right-5 top-5 rounded-full bg-white p-3 text-slate-900 shadow-lg">
                    <Share2 className="h-5 w-5" />
                </button>
            </div>

            <main className="mx-auto -mt-10 max-w-3xl px-3 pb-44 sm:-mt-12 sm:px-4 sm:pb-40">
                <section className="rounded-3xl bg-white p-4 shadow-xl ring-1 ring-slate-100 sm:p-6">
                    <div className="flex items-start gap-3 sm:gap-4">
                        <div className="rounded-2xl bg-[#014390]/10 p-3 text-[#014390]">
                            <Trophy className="h-7 w-7" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 sm:text-2xl">TENIS</h1>
                            <p className="mt-1 text-sm text-slate-600 sm:text-base">
                                {fecha.toLocaleDateString('es-ES', { weekday: 'long', day: '2-digit', month: 'long' })}{' '}
                                {fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} · {partido.duracion_minutos} min
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center sm:gap-4">
                        <div>
                            <p className="text-sm text-slate-500">Género</p>
                            <p className="font-black text-slate-900">{partido.genero === 'todos' ? 'Todos' : partido.genero}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Nivel</p>
                            <p className="font-black text-slate-900">{partido.nivel_minimo}-{partido.nivel_maximo}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Tipo</p>
                            <p className="font-black text-slate-900 capitalize">{partido.tipo}</p>
                        </div>
                    </div>
                </section>

                <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-xl font-black text-slate-900">Jugadores</h2>
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                        {plazas.map((_, index) => {
                            const participante = partido.jugadores?.[index]?.jugador;
                            return (
                                <div key={index} className="flex min-h-28 flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
                                    {participante ? (
                                        <>
                                            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#014390] text-sm font-black text-white">
                                                {participante.nombre[0]}{participante.apellidos[0]}
                                            </div>
                                            <p className="font-bold text-slate-900">{participante.nombre} {participante.apellidos}</p>
                                            <p className="text-xs text-slate-500">{participante.nivel}</p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mb-2 rounded-full border border-blue-200 p-3 text-blue-600">
                                                <Plus className="h-6 w-6" />
                                            </div>
                                            <p className="font-bold text-blue-600">Unirse</p>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>

                <button onClick={openWhatsapp} disabled={!partido.whatsapp_grupo} className="mx-auto mt-6 flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3 font-black text-white shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300">
                    <MessageCircle className="h-5 w-5" /> Chat / WhatsApp
                </button>

                <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-xl font-black text-slate-900">Información</h2>
                    <div className="mt-5 space-y-4 text-slate-700">
                        <p className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-[#014390]" /> {partido.pista_nombre || 'Pista acordada por WhatsApp'} · {partido.pista_direccion || 'Oviedo'}</p>
                        <p className="flex gap-3"><Calendar className="h-5 w-5 shrink-0 text-[#014390]" /> Se juega solo en la zona de Oviedo.</p>
                        <p className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-[#014390]" /> La pista se acuerda manualmente entre jugadores.</p>
                        <p className="flex gap-3"><Users className="h-5 w-5 shrink-0 text-[#014390]" /> {partido.plazas_ocupadas}/{partido.plazas_totales} jugadores apuntados.</p>
                    </div>
                </section>

                {partido.resultado_propuesto_por && partido.estado !== 'jugado' && (
                    <section className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-5 shadow-sm sm:p-6">
                        <h2 className="text-xl font-black text-amber-900">Resultado pendiente de confirmación</h2>
                        <p className="mt-2 text-sm font-semibold text-amber-800">
                            {partido.resultado_propuesto_por.nombre} propuso {partido.sets_creador}-{partido.sets_rival}. Otro jugador debe introducir el mismo marcador para cerrar el partido.
                        </p>
                    </section>
                )}

                {actionError && (
                    <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700 ring-1 ring-red-100">
                        {actionError}
                    </p>
                )}
            </main>

            <div className="fixed bottom-0 left-0 right-0 border-t border-slate-100 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur sm:p-4">
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:flex-row">
                    {isCreator ? (
                        <>
                            <button onClick={() => setShowCancelConfirm(true)} className="flex-1 rounded-2xl bg-red-600 py-3.5 text-base font-black text-white shadow-xl hover:bg-red-700 sm:py-4 sm:text-lg">
                                Cancelar
                            </button>
                            <button onClick={() => setShowResultForm(true)} className="flex-1 rounded-2xl bg-slate-900 py-3.5 text-base font-black text-white shadow-xl hover:bg-slate-800 sm:py-4 sm:text-lg">
                                Marcar jugado / Proponer resultado
                            </button>
                        </>
                    ) : isParticipant ? (
                        <>
                            <button onClick={handleLeave} className="flex-1 rounded-2xl bg-slate-200 py-3.5 text-base font-black text-slate-900 shadow-xl hover:bg-slate-300 sm:py-4 sm:text-lg">
                                Abandonar
                            </button>
                            <button onClick={() => setShowResultForm(true)} className="flex-1 rounded-2xl bg-slate-900 py-3.5 text-base font-black text-white shadow-xl hover:bg-slate-800 sm:py-4 sm:text-lg">
                                Confirmar resultado
                            </button>
                        </>
                    ) : (
                        <button onClick={handleJoin} className="block w-full rounded-2xl bg-blue-600 py-3.5 text-base font-black text-white shadow-xl hover:bg-blue-700 sm:py-4 sm:text-lg">
                            Unirme al partido
                        </button>
                    )}
                </div>
            </div>

            {showCancelConfirm && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl animate-scaleIn sm:p-6">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <X className="h-7 w-7" />
                        </div>
                        <h2 className="mt-5 text-xl font-black text-slate-900 sm:text-2xl">¿Cancelar partido?</h2>
                        <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
                            Se cancelará para todos los jugadores apuntados y dejará de aparecer en la lista de partidos disponibles.
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <button
                                onClick={() => setShowCancelConfirm(false)}
                                className="rounded-2xl bg-slate-100 py-3.5 font-black text-slate-700 hover:bg-slate-200"
                            >
                                Volver
                            </button>
                            <button
                                onClick={handleCancel}
                                className="rounded-2xl bg-red-600 py-3.5 font-black text-white hover:bg-red-700"
                            >
                                Sí, cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showResultForm && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl animate-scaleIn sm:p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#014390]/10 text-[#014390]">
                                    <Trophy className="h-7 w-7" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Resultado</h2>
                                    <p className="mt-1 text-sm font-semibold text-slate-500">
                                        {partido.resultado_propuesto_por ? 'Confirma el marcador propuesto.' : 'Propón el marcador del partido.'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setShowResultForm(false);
                                    setResultError('');
                                }}
                                className="rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <p className="mt-5 rounded-2xl bg-blue-50 p-4 text-sm font-semibold leading-6 text-blue-900">
                            Para que sea fiable, otro jugador tendrá que introducir exactamente el mismo marcador antes de cerrar el partido.
                        </p>

                        {resultError && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">{resultError}</p>}

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="space-y-2 text-sm font-bold text-slate-700">
                                Sets de {partido.creador.nombre}
                                <select value={setsCreador} onChange={(e) => setSetsCreador(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                    <option value={0}>0</option>
                                    <option value={1}>1</option>
                                    <option value={2}>2</option>
                                </select>
                            </label>
                            <label className="space-y-2 text-sm font-bold text-slate-700">
                                Sets del rival
                                <select value={setsRival} onChange={(e) => setSetsRival(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                    <option value={0}>0</option>
                                    <option value={1}>1</option>
                                    <option value={2}>2</option>
                                </select>
                            </label>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <button
                                onClick={() => {
                                    setShowResultForm(false);
                                    setResultError('');
                                }}
                                className="rounded-2xl bg-slate-100 py-3.5 font-black text-slate-700 hover:bg-slate-200"
                            >
                                Volver
                            </button>
                            <button onClick={handlePlayed} className="rounded-2xl bg-slate-900 py-3.5 font-black text-white hover:bg-slate-800">
                                {partido.resultado_propuesto_por ? 'Confirmar resultado' : 'Proponer resultado'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
