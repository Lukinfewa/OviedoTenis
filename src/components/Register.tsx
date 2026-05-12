import { useState } from 'react';
import { Trophy, X, User, Mail, Phone, Lock, Eye, EyeOff, Zap, BarChart2, Check, ArrowRight, Trophy as TrophyIcon } from 'lucide-react';
import { crmService, humanizeError } from '../services/api';
import type { Jugador } from '../types';

interface RegisterProps {
    onClose: () => void;
    onSuccess: (jugador: Jugador) => void;
}

type Nivel = Jugador['nivel'];

export default function Register({ onClose, onSuccess }: RegisterProps) {
    const [nombre, setNombre] = useState('');
    const [apellidos, setApellidos] = useState('');
    const [email, setEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [nivel, setNivel] = useState<Nivel>('intermedio');
    const [acceptTerms, setAcceptTerms] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<boolean>(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!acceptTerms) {
            setError('Debes aceptar los términos y la política de privacidad.');
            return;
        }

        if (password.length < 4) {
            setError('La contraseña debe tener al menos 4 caracteres.');
            return;
        }

        try {
            setSubmitting(true);

            const jugadorCreado = await crmService.createJugador({
                nombre: nombre.trim(),
                apellidos: apellidos.trim(),
                email: email.trim().toLowerCase(),
                telefono: telefono.trim(),
                nivel,
                password,
            });

            setSuccess(true);

            setTimeout(() => {
                onSuccess(jugadorCreado);
            }, 1200);
        } catch (e) {
            setError(humanizeError(e, 'No se pudo crear la cuenta.'));
        } finally {
            setSubmitting(false);
        }
    };

    const nivelOptions: { value: Nivel; label: string; color: string }[] = [
        { value: 'principiante', label: 'Principiante', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
        { value: 'intermedio', label: 'Intermedio', color: 'bg-blue-100 text-blue-700 border-blue-200' },
        { value: 'avanzado', label: 'Avanzado', color: 'bg-red-100 text-red-700 border-red-200' },
    ];

    return (
        <div className="fixed inset-0 z-[60] bg-[#014390]/40 backdrop-blur-md flex items-center justify-center p-2 md:p-6 animate-fadeIn">
            <div
                className="bg-white rounded-3xl shadow-2xl shadow-[#014390]/20 w-full max-w-5xl overflow-hidden border border-slate-100 grid grid-cols-1 lg:grid-cols-2 max-h-[95vh]"
                style={{ fontFamily: "'Inter', sans-serif" }}
            >
                {/* ── Lado izquierdo: branding ── */}
                <div className="relative hidden lg:flex flex-col justify-between p-10 bg-[#014390] text-white overflow-hidden">
                    <div className="absolute inset-0 z-0">
                        <img
                            src="/images/nole.jpg"
                            alt="Pista de tenis Oviedo"
                            className="w-full h-full object-cover opacity-30"
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-[#014390] via-[#014390]/85 to-transparent" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2.5 mb-10">
                            <div className="bg-[#d0ed00] p-2 rounded-lg text-[#014390]">
                                <Trophy className="h-5 w-5" />
                            </div>
                            <span
                                className="text-xl font-black tracking-tight uppercase italic"
                                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                            >
                Oviedo<span className="text-[#d0ed00]">Tenis</span>
              </span>
                        </div>

                        <h1
                            className="text-4xl font-black leading-[1.1] mb-4"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                            Crea tu cuenta y<br />
                            <span className="text-[#d0ed00]">empieza a competir</span>
                        </h1>
                        <p className="text-white/80 text-base max-w-md">
                            Únete a la comunidad de tenis amateur de Oviedo. Encuentra rivales de tu nivel,
                            programa partidos y escala en el ranking.
                        </p>
                    </div>

                    <div className="relative z-10 grid grid-cols-2 gap-3 mt-10">
                        <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                            <Zap className="h-5 w-5 text-[#d0ed00] mb-2" />
                            <h3 className="font-bold text-sm mb-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                                Reto Rápido
                            </h3>
                            <p className="text-xs text-white/80 leading-snug">
                                Reserva pistas y reta rivales en segundos.
                            </p>
                        </div>
                        <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                            <BarChart2 className="h-5 w-5 text-[#d0ed00] mb-2" />
                            <h3 className="font-bold text-sm mb-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                                Ranking en vivo
                            </h3>
                            <p className="text-xs text-white/80 leading-snug">
                                Tu progreso se actualiza tras cada partido.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Lado derecho: formulario ── */}
                <div className="relative p-6 md:p-10 overflow-y-auto bg-white">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-[#737782] hover:text-[#191c1d] transition-colors p-1 hover:bg-slate-100 rounded-full"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    <div className="lg:hidden mb-6 flex items-center gap-2.5">
                        <div className="bg-[#014390] p-2 rounded-lg text-white">
                            <Trophy className="h-5 w-5" />
                        </div>
                        <span
                            className="text-xl font-black tracking-tight text-[#014390] uppercase italic"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
              Oviedo<span className="text-[#576500]">Tenis</span>
            </span>
                    </div>

                    <div className="mb-6">
                        <h2
                            className="text-2xl font-black text-[#014390] mb-1"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                            Crea tu cuenta
                        </h2>
                        <p className="text-sm text-[#434751]">Empieza tu camino competitivo en Oviedo.</p>
                    </div>

                    {success ? (
                        <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
                            <div className="bg-emerald-100 text-emerald-700 rounded-full p-4">
                                <Check className="h-10 w-10" />
                            </div>
                            <h3
                                className="text-xl font-black text-[#014390]"
                                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                            >
                                ¡Bienvenido a OviedoTenis!
                            </h3>
                            <p className="text-sm text-[#434751] max-w-xs">
                                Tu cuenta de jugador se ha creado correctamente. Te llevamos al panel...
                            </p>
                            <TrophyIcon className="h-6 w-6 text-[#d0ed00] animate-bounce" />
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold p-3 rounded-xl animate-fadeIn">
                                    {error}
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <span className="h-px flex-1 bg-slate-200" />
                                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Completa tus datos</span>
                                <span className="h-px flex-1 bg-slate-200" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-1.5">
                                        Nombre
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737782]" />
                                        <input
                                            required
                                            value={nombre}
                                            onChange={(e) => setNombre(e.target.value)}
                                            placeholder="Carlos"
                                            className="w-full bg-[#f8f9fa] border border-slate-200 text-[#191c1d] rounded-xl pl-10 pr-3 py-3 text-sm focus:ring-2 focus:ring-[#014390]/20 focus:border-[#014390] transition-all placeholder:text-[#737782] outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-1.5">
                                        Apellidos
                                    </label>
                                    <input
                                        required
                                        value={apellidos}
                                        onChange={(e) => setApellidos(e.target.value)}
                            placeholder="Garcia"
                                        className="w-full bg-[#f8f9fa] border border-slate-200 text-[#191c1d] rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-[#014390]/20 focus:border-[#014390] transition-all placeholder:text-[#737782] outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-1.5">
                                    Correo electrónico
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737782]" />
                                    <input
                                        required
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="carlos@oviedotenis.com"
                                        className="w-full bg-[#f8f9fa] border border-slate-200 text-[#191c1d] rounded-xl pl-10 pr-3 py-3 text-sm focus:ring-2 focus:ring-[#014390]/20 focus:border-[#014390] transition-all placeholder:text-[#737782] outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-1.5">
                                        Teléfono
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737782]" />
                                        <input
                                            required
                                            value={telefono}
                                            onChange={(e) => setTelefono(e.target.value)}
                                            placeholder="600 123 456"
                                            className="w-full bg-[#f8f9fa] border border-slate-200 text-[#191c1d] rounded-xl pl-10 pr-3 py-3 text-sm focus:ring-2 focus:ring-[#014390]/20 focus:border-[#014390] transition-all placeholder:text-[#737782] outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-1.5">
                                        Contraseña
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737782]" />
                                        <input
                                            required
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-[#f8f9fa] border border-slate-200 text-[#191c1d] rounded-xl pl-10 pr-10 py-3 text-sm focus:ring-2 focus:ring-[#014390]/20 focus:border-[#014390] transition-all placeholder:text-[#737782] outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737782] hover:text-[#191c1d] transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#434751] uppercase tracking-wider mb-2">
                                    Tu nivel de juego
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {nivelOptions.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setNivel(opt.value)}
                                            className={`px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                                                nivel === opt.value
                                                    ? `${opt.color} scale-[1.02] shadow-sm`
                                                    : 'bg-[#f8f9fa] border-slate-200 text-[#737782] hover:border-slate-300'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-start gap-2 pt-1">
                                <input
                                    id="terms"
                                    type="checkbox"
                                    checked={acceptTerms}
                                    onChange={(e) => setAcceptTerms(e.target.checked)}
                                    className="h-4 w-4 mt-0.5 rounded border-slate-300 text-[#014390] focus:ring-[#014390]"
                                />
                                <label htmlFor="terms" className="text-xs text-[#434751] leading-snug">
                                    Acepto los{' '}
                                    <a href="#" className="text-[#014390] font-bold hover:underline">
                                        Términos de Uso
                                    </a>{' '}
                                    y la{' '}
                                    <a href="#" className="text-[#014390] font-bold hover:underline">
                                        Política de Privacidad
                                    </a>
                                    .
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-[#d0ed00] hover:bg-[#b8d300] text-[#414c00] font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-[#d0ed00]/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {submitting ? (
                                    <span>Creando cuenta...</span>
                                ) : (
                                    <>
                                        <span>Crear cuenta de jugador</span>
                                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>

                            <p className="text-center text-xs text-[#434751] pt-1">
                                ¿Ya tienes cuenta?{' '}
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="text-[#014390] font-bold hover:underline"
                                >
                                    Inicia sesión
                                </button>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
