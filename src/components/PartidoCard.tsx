import { Calendar, Clock, MapPin, Trophy, Users } from 'lucide-react';
import type { PartidoAbierto } from '../types';

interface Props {
    partido: PartidoAbierto;
    onOpen: (partido: PartidoAbierto) => void;
}

export default function PartidoCard({ partido, onOpen }: Props) {
    const fecha = new Date(partido.fecha_hora);
    const plazasLibres = partido.plazas_totales - partido.plazas_ocupadas;

    return (
        <button
            onClick={() => onOpen(partido)}
            className="w-full rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#014390] text-white">
                        <Trophy className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest text-[#014390]">Tenis · Oviedo</p>
                        <h3 className="text-lg font-black text-slate-900">{partido.pista_nombre || 'Pista acordada por WhatsApp'}</h3>
                        <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                            <MapPin className="h-4 w-4" /> {partido.pista_direccion || 'Oviedo'}
                        </p>
                    </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${partido.estado === 'abierto' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
          {partido.estado}
        </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center">
                <div>
                    <Calendar className="mx-auto mb-1 h-4 w-4 text-[#014390]" />
                    <p className="text-xs text-slate-500">Fecha</p>
                    <p className="font-bold text-slate-900">{fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</p>
                </div>
                <div>
                    <Clock className="mx-auto mb-1 h-4 w-4 text-[#014390]" />
                    <p className="text-xs text-slate-500">Hora</p>
                    <p className="font-bold text-slate-900">{fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div>
                    <Users className="mx-auto mb-1 h-4 w-4 text-[#014390]" />
                    <p className="text-xs text-slate-500">Plazas</p>
                    <p className="font-bold text-slate-900">{plazasLibres} libres</p>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          Nivel {partido.nivel_minimo}-{partido.nivel_maximo}
        </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          {partido.tipo}
        </span>
                <span className="rounded-full bg-[#d0ed00]/30 px-3 py-1 text-xs font-bold text-[#414c00]">
          {partido.genero === 'todos' ? 'Todos los jugadores' : partido.genero}
        </span>
            </div>
        </button>
    );
}