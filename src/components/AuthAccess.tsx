import { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Mail, Shield, Trophy, User, UserCircle } from 'lucide-react';
import { authService, crmService, humanizeError } from '../services/api';
import type { AuthResult } from '../services/api';
import type { Jugador } from '../types';

interface AuthAccessProps {
  initialRole: 'player' | 'admin';
  initialMode: 'login' | 'register';
  onBack: () => void;
  onLoggedIn: (login: AuthResult) => void;
}

export default function AuthAccess({ initialRole, initialMode, onBack, onLoggedIn }: AuthAccessProps) {
  const [role, setRole] = useState<'player' | 'admin'>(initialRole);
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [telefono, setTelefono] = useState('');
  const [nivel, setNivel] = useState<Jugador['nivel']>('intermedio');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = role === 'admin';

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    try {
      setSubmitting(true);
      onLoggedIn(await authService.login(role, email.trim().toLowerCase(), password));
    } catch (err) {
      setError(humanizeError(err, 'No se pudo iniciar sesion.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      const jugador = await crmService.createJugador({
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        email: email.trim().toLowerCase(),
        telefono: telefono.trim(),
        nivel,
        password,
      });
      const login = await authService.login('player', jugador.email, password);
      onLoggedIn(login);
    } catch (err) {
      setError(humanizeError(err, 'No se pudo crear la cuenta.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#eef2e8] text-[#111827]">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        <section className="relative hidden overflow-hidden bg-[#014390] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <img src="/images/auth-tsitsipas.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#014390] via-[#014390]/90 to-[#111827]/70" />

          <div className="relative z-10">
            <button onClick={onBack} className="mb-10 inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-black hover:bg-white/15">
              <ArrowLeft className="h-4 w-4" /> Volver
            </button>
            <div className="flex items-center gap-3">
              <span className="rounded-2xl bg-[#d7ff42] p-3 text-[#111827]"><Trophy className="h-6 w-6" /></span>
              <span className="text-2xl font-black uppercase italic">OviedoTenis</span>
            </div>
            <h1 className="mt-12 max-w-xl text-5xl font-black leading-tight">
              Tu cuenta para jugar, competir y gestionar el tenis en Oviedo.
            </h1>
            <p className="mt-5 max-w-lg text-lg font-semibold leading-8 text-white/70">
              Acceso separado para jugadores y administración, con registro rápido por email y contraseña.
            </p>
          </div>

        </section>

        <section className="flex min-h-screen items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-xl rounded-[28px] bg-white p-5 shadow-2xl shadow-slate-900/10 ring-1 ring-black/5 sm:rounded-[32px] sm:p-8">
            <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-black text-slate-600 hover:bg-slate-200 lg:hidden">
              <ArrowLeft className="h-4 w-4" /> Volver
            </button>

            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#d8e2ff] text-[#014390]">
                {isAdmin ? <Shield className="h-8 w-8" /> : <UserCircle className="h-8 w-8" />}
              </span>
              <h2 className="mt-5 text-2xl font-black text-[#014390] sm:text-3xl">
                {isAdmin ? 'Acceso Admin' : mode === 'register' ? 'Crear cuenta jugador' : 'Acceso Jugador'}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-6 text-slate-500">
                {isAdmin ? 'Gestiona liguillas, jugadores, pistas y partidos.' : 'Entra para crear partidos, apuntarte a liguillas y ver tus reservas.'}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
              <button type="button" onClick={() => { setRole('player'); setMode('login'); setError(''); }} className={`rounded-xl px-4 py-3 text-sm font-black ${!isAdmin ? 'bg-white text-[#014390] shadow-sm' : 'text-slate-500'}`}>Jugador</button>
              <button type="button" onClick={() => { setRole('admin'); setMode('login'); setError(''); }} className={`rounded-xl px-4 py-3 text-sm font-black ${isAdmin ? 'bg-white text-[#014390] shadow-sm' : 'text-slate-500'}`}>Admin</button>
            </div>

            {!isAdmin && (
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[#eef2e8] p-1">
                <button type="button" onClick={() => setMode('login')} className={`rounded-xl px-4 py-2.5 text-sm font-black ${mode === 'login' ? 'bg-white text-[#111827] shadow-sm' : 'text-slate-500'}`}>Entrar</button>
                <button type="button" onClick={() => setMode('register')} className={`rounded-xl px-4 py-2.5 text-sm font-black ${mode === 'register' ? 'bg-white text-[#111827] shadow-sm' : 'text-slate-500'}`}>Registrarse</button>
              </div>
            )}

            {error && <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-black text-red-700">{error}</div>}

            <form onSubmit={mode === 'register' && !isAdmin ? handleRegister : handleLogin} className="mt-6 space-y-4">
              {mode === 'register' && !isAdmin && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <AuthInput label="Nombre" value={nombre} onChange={setNombre} icon={<User />} placeholder="Carlos" required />
                  <AuthInput label="Apellidos" value={apellidos} onChange={setApellidos} placeholder="Garcia" required />
                </div>
              )}

              <AuthInput label="Correo electrónico" type="email" value={email} onChange={setEmail} icon={<Mail />} placeholder={isAdmin ? 'admin@oviedotenis.com' : 'tuemail@gmail.com'} required />

              {mode === 'register' && !isAdmin && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <AuthInput label="Telefono" value={telefono} onChange={setTelefono} placeholder="600 123 456" required />
                  <label className="block space-y-1.5">
                    <span className="text-xs font-black uppercase text-slate-500">Nivel</span>
                    <select value={nivel} onChange={(event) => setNivel(event.target.value as Jugador['nivel'])} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-bold outline-none focus:border-[#014390]">
                      <option value="principiante">Principiante</option>
                      <option value="intermedio">Intermedio</option>
                      <option value="avanzado">Avanzado</option>
                    </select>
                  </label>
                </div>
              )}

              <AuthInput label="Contraseña" type="password" value={password} onChange={setPassword} icon={<Lock />} placeholder="••••••••" required />

              <button disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#014390] py-4 font-black text-white shadow-lg shadow-[#014390]/20 hover:bg-[#2b5ba9] disabled:opacity-60">
                {mode === 'register' && !isAdmin ? 'Crear cuenta' : isAdmin ? 'Entrar como Admin' : 'Entrar como Jugador'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

          </div>
        </section>
      </div>
    </main>
  );
}

function AuthInput({ label, value, onChange, icon, type = 'text', placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; icon?: React.ReactNode; type?: string; placeholder?: string; required?: boolean }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-black uppercase text-slate-500">{label}</span>
      <span className="relative block">
        {icon && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
        <input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-bold outline-none focus:border-[#014390] ${icon ? 'pl-11' : ''}`} />
      </span>
    </label>
  );
}
