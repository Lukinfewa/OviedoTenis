import { useEffect, useState } from 'react';
import { ArrowRight, Shield, Trophy, X, Zap, Users, Clock } from 'lucide-react';
import { crmService, humanizeError, partidoAbiertoService } from '../services/api';
import type { Jugador, PartidoAbierto } from '../types';
import { fallbackManagedCourts, onlyManagedCourts } from '../lib/courts';

interface Props {
    jugador: Jugador;
    onClose: () => void;
    onSuccess: () => void;
}

type Step = 'details' | 'confirm' | 'success';

const horasDisponibles = Array.from({ length: 25 }, (_, index) => {
    const totalMinutes = 9 * 60 + index * 30;
    const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const minutes = String(totalMinutes % 60).padStart(2, '0');
    return `${hours}:${minutes}`;
});

export default function CrearPartidoModal({ jugador, onClose, onSuccess }: Props) {
    const [step, setStep] = useState<Step>('details');
    const tipo: PartidoAbierto['tipo'] = 'amistoso';
    const [genero, setGenero] = useState<PartidoAbierto['genero']>('todos');
    const [fecha, setFecha] = useState('');
    const [hora, setHora] = useState('');
    const [duracion, setDuracion] = useState(60);
    const [plazas, setPlazas] = useState(4);
    const [pistaNombre, setPistaNombre] = useState('');
    const [pistaDireccion, setPistaDireccion] = useState('Oviedo');
    const [pistas, setPistas] = useState(fallbackManagedCourts);
    const [whatsapp, setWhatsapp] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadPistas = async () => {
            try {
                const data = await crmService.getPistas();
                const apiPistas = onlyManagedCourts(data).map((pista) => ({
                    id_pista: pista.id_pista,
                    nombre: pista.nombre,
                    zona: 'Oviedo',
                }));
                const merged = [
                    ...apiPistas,
                    ...fallbackManagedCourts.filter((fallback) => !apiPistas.some((apiPista) => apiPista.nombre.toLowerCase() === fallback.nombre.toLowerCase())),
                ];
                setPistas(merged);
            } catch {
                setPistas(fallbackManagedCourts);
            }
        };

        loadPistas();
    }, []);

    const handlePistaChange = (nombre: string) => {
        const selected = pistas.find((pista) => pista.nombre === nombre);
        setPistaNombre(nombre);
        setPistaDireccion(selected?.zona || 'Oviedo');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validaciones
        if (!fecha || !hora) {
            setError('Por favor, rellena la fecha y hora del partido.');
            return;
        }

        if (hora < '09:00' || hora > '21:00') {
            setError('Los partidos solo se pueden publicar entre las 09:00 y las 21:00.');
            return;
        }

        if (![60, 120].includes(duracion)) {
            setError('La duración solo puede ser de 60 o 120 minutos.');
            return;
        }

        if (!pistaNombre) {
            setError('Selecciona una pista para publicar el partido.');
            return;
        }

        setSubmitting(true);

        try {
            await partidoAbiertoService.crearPartidoAbierto({
                idCreador: jugador.id_jugador,
                fechaHora: `${fecha}T${hora}:00`,
                duracionMinutos: duracion,
                nivelMinimo: 0,
                nivelMaximo: 7,
                genero,
                tipo,
                plazasTotales: plazas,
                pistaNombre: pistaNombre || 'Pista acordada por WhatsApp',
                pistaDireccion: pistaDireccion || 'Oviedo',
                whatsappGrupo: whatsapp || undefined,
            });
            setStep('success');

            // Esperar antes de cerrar y recargar
            setTimeout(() => {
                onSuccess();
            }, 2000);
        } catch (err) {
            setError(humanizeError(err, 'No se pudo publicar el partido. Revisa los datos e intentalo de nuevo.'));
            setSubmitting(false);
        }
    };

    if (step === 'details') {
        return (
            <div className="fixed inset-0 z-[70] overflow-y-auto bg-white animate-fadeIn">
                <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white/95 px-4 py-4 backdrop-blur border-b border-slate-100 sm:px-5">
                    <button onClick={onClose} className="rounded-full p-2 text-slate-700 hover:bg-slate-100">
                        <X className="h-6 w-6" />
                    </button>
                    <h1 className="min-w-0 flex-1 text-center text-base font-black text-slate-900 sm:text-xl">Configura tu partido amistoso</h1>
                    <div className="w-10" />
                </header>

                <form onSubmit={(e) => { e.preventDefault(); setStep('confirm'); }} className="mx-auto max-w-3xl space-y-6 px-5 py-8 pb-24">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-semibold p-4 rounded-xl">
                            {error}
                        </div>
                    )}

                    {/* Género */}
                    <section className="rounded-3xl border border-slate-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-black text-slate-900 flex items-center gap-2">
                            <Users className="h-5 w-5" /> Género de jugadores
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ['todos', 'Todos ', 'Todos pueden jugar'],
                                ['hombres', 'Solo hombres ', 'Solo hombres'],
                                ['mujeres', 'Solo mujeres ', 'Solo mujeres'],
                                ['mixto', 'Mixto', '1H + 1M por equipo'],
                            ].map(([value, title, subtitle]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setGenero(value as PartidoAbierto['genero'])}
                                    className={`rounded-2xl p-4 text-center transition-all border-2 ${
                                        genero === value
                                            ? 'border-[#014390] bg-[#014390]/5'
                                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                                    }`}
                                >
                                    <p className="font-black text-slate-900">{title}</p>
                                    <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Fecha y Hora */}
                    <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
                        <label className="space-y-2 text-sm font-bold text-slate-700">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-[#014390]" /> Fecha
                            </div>
                            <input
                                required
                                type="date"
                                value={fecha}
                                onChange={(e) => setFecha(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                            />
                        </label>
                        <label className="space-y-2 text-sm font-bold text-slate-700">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-[#014390]" /> Hora
                            </div>
                            <select
                                required
                                value={hora}
                                onChange={(e) => setHora(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                            >
                                <option value="">Selecciona hora</option>
                                {horasDisponibles.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </section>

                    {/* Duración y Plazas */}
                    <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
                        <label className="space-y-2 text-sm font-bold text-slate-700">
                            <div className="flex items-center gap-2">
                                <Zap className="h-4 w-4 text-[#014390]" /> Duración
                            </div>
                            <select
                                value={duracion}
                                onChange={(e) => setDuracion(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                            >
                                <option value={60}>60 minutos</option>
                                <option value={120}>120 minutos</option>
                            </select>
                        </label>
                        <label className="space-y-2 text-sm font-bold text-slate-700">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-[#014390]" /> Plazas
                            </div>
                            <select
                                value={plazas}
                                onChange={(e) => setPlazas(Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                            >
                                <option value={2}>2 jugadores (1v1)</option>
                                <option value={4}>4 jugadores (2v2)</option>
                            </select>
                        </label>
                    </section>

                    {/* Pista */}
                    <section className="rounded-3xl border border-slate-200 bg-white p-6">
                        <h2 className="mb-4 text-lg font-black text-slate-900 flex items-center gap-2">
                            <Trophy className="h-5 w-5" /> Pista
                        </h2>
                        <div className="space-y-3">
                            <label className="block space-y-2 text-sm font-bold text-slate-700">
                                Nombre de pista o centro
                                <div className="relative">
                                    <Trophy className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <select
                                        required
                                        value={pistaNombre}
                                        onChange={(e) => handlePistaChange(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                                    >
                                        <option value="">Selecciona una pista</option>
                                        {pistas.map((pista) => (
                                            <option key={`${pista.id_pista}-${pista.nombre}`} value={pista.nombre}>
                                                {pista.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </label>
                            <label className="block space-y-2 text-sm font-bold text-slate-700">
                                Enlace WhatsApp (opcional)
                                <input
                                    value={whatsapp}
                                    onChange={(e) => setWhatsapp(e.target.value)}
                                    placeholder="https://chat.whatsapp.com/..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#014390] focus:ring-2 focus:ring-[#014390]/10"
                                />
                            </label>
                        </div>

                        <div className="mt-4 flex gap-3 rounded-2xl bg-blue-50 p-4 text-sm text-blue-800">
                            <Shield className="h-5 w-5 shrink-0" />
                            <p><span className="font-bold">OviedoTenis</span> no reserva pista. Los jugadores acordáis el lugar por WhatsApp.</p>
                        </div>
                    </section>

                    <div className="fixed bottom-0 left-0 right-0 bg-white/95 p-4 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur">
                        <button
                            type="submit"
                            className="mx-auto flex w-full max-w-3xl items-center justify-center gap-2 rounded-2xl bg-[#014390] hover:bg-[#2b5ba9] py-4 text-lg font-black text-white shadow-xl transition-all"
                        >
                            Continuar <ArrowRight className="h-5 w-5" />
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    if (step === 'confirm') {
        return (
            <div className="fixed inset-0 z-[70] overflow-y-auto bg-white animate-fadeIn">
                <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white/95 px-4 py-4 backdrop-blur border-b border-slate-100 sm:px-5">
                    <button onClick={() => setStep('details')} className="rounded-full p-2 text-slate-700 hover:bg-slate-100">
                        <X className="h-6 w-6" />
                    </button>
                    <h1 className="min-w-0 flex-1 text-center text-base font-black text-slate-900 sm:text-xl">Confirma tu partido</h1>
                    <div className="w-10" />
                </header>

                <form onSubmit={handleSubmit} className="mx-auto max-w-2xl px-4 py-6 pb-28 space-y-5 sm:px-5 sm:py-8 sm:space-y-6">
                    {/* Resumen */}
                    <div className="rounded-3xl border-2 border-[#014390] bg-gradient-to-br from-[#014390]/5 to-[#d0ed00]/5 p-4 space-y-4 sm:p-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-500 uppercase">Tipo</p>
                                <p className="text-lg font-black text-slate-900">Amistoso</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-500 uppercase">Género</p>
                                <p className="text-lg font-black text-slate-900">{genero}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-500 uppercase">Fecha & Hora</p>
                                <p className="text-lg font-black text-slate-900">{fecha} - {hora}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-500 uppercase">Duración</p>
                                <p className="text-lg font-black text-slate-900">{duracion} min</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-500 uppercase">Plazas</p>
                                <p className="text-lg font-black text-slate-900">{plazas} jugadores</p>
                            </div>
                            <div className="space-y-1 sm:col-span-2">
                                <p className="text-xs font-bold text-slate-500 uppercase">Pista</p>
                                <p className="text-lg font-black text-slate-900">{pistaNombre || 'Por acordar'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Beneficios */}
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                        <p className="font-bold text-emerald-900">✅ Al publicar tu partido:</p>
                        <ul className="space-y-1 text-sm text-emerald-800">
                            <li>✓ Otros jugadores podrán ver tu partido</li>
                            <li>✓ Otros jugadores podrán apuntarse desde la app</li>
                            <li>✓ Podrás compartir los datos del partido</li>
                            <li>✓ Será un partido amistoso sin clasificación asociada</li>
                        </ul>
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 bg-white/95 p-4 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur">
                        <div className="mx-auto flex w-full max-w-2xl gap-3">
                            <button
                                type="button"
                                onClick={() => setStep('details')}
                                className="flex-1 rounded-2xl bg-slate-200 hover:bg-slate-300 py-4 text-lg font-black text-slate-900 transition-all disabled:opacity-60"
                                disabled={submitting}
                            >
                                Editar
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-[#d0ed00] hover:bg-[#b8d300] py-4 text-lg font-black text-slate-900 shadow-xl transition-all disabled:opacity-60"
                            >
                                {submitting ? 'Publicando...' : 'Publicar Partido'} {!submitting && <ArrowRight className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        );
    }

    if (step === 'success') {
        return (
            <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="mx-4 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-6 text-center sm:p-8">
                    <div className="flex justify-center">
                        <div className="bg-emerald-100 rounded-full p-4 animate-bounce">
                            <Trophy className="h-12 w-12 text-emerald-600" />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <h2 className="text-2xl font-black text-slate-900">¡Partido publicado!</h2>
                        <p className="text-slate-600">Tu partido amistoso está disponible para otros tenistas de Oviedo.</p>
                    </div>

                    <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                        <p><span className="font-bold"> Tip:</span> Comparte el enlace por WhatsApp para encontrar más rivales rápidamente.</p>
                    </div>

                    <div className="pt-4 flex flex-col gap-2">
                        <p className="text-xs text-slate-500">Volviendo a la lista de partidos...</p>
                        <div className="flex justify-center gap-1">
                            <div className="h-2 w-2 rounded-full bg-slate-400 animate-pulse"></div>
                            <div className="h-2 w-2 rounded-full bg-slate-400 animate-pulse" style={{animationDelay: '0.2s'}}></div>
                            <div className="h-2 w-2 rounded-full bg-slate-400 animate-pulse" style={{animationDelay: '0.4s'}}></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null;
}
