import { useEffect, useState } from 'react';
import { statsService } from '../services/api';
import {
  ArrowRight,
  BarChart2,
  Check,
  Flame,
  Heart,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  Star,
  Swords,
  Target,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';

interface LandingProps {
  onLogin: () => void;
  onRegister: () => void;
}

const players = [
  { name: 'Carlos M.', level: 'Avanzado', wins: 34, zone: 'El Cristo', color: 'bg-red-100 text-red-700' },
  { name: 'Elena P.', level: 'Intermedio', wins: 18, zone: 'Montecerrao', color: 'bg-blue-100 text-blue-700' },
  { name: 'Marcos R.', level: 'Principiante', wins: 5, zone: 'La Corredoria', color: 'bg-green-100 text-green-700' },
];

const features = [
  {
    icon: <Target className="h-6 w-6" />,
    title: 'Emparejamiento por nivel',
    text: 'Encuentra rivales compatibles para que cada partido sea competitivo y divertido.',
    bg: 'bg-[#d8e2ff] text-[#014390]',
  },
  {
    icon: <MessageCircle className="h-6 w-6" />,
    title: 'Coordina en un toque',
    text: 'Propón hora, pista y condiciones. El partido queda organizado desde la app.',
    bg: 'bg-[#d2f000]/25 text-[#414c00]',
  },
  {
    icon: <BarChart2 className="h-6 w-6" />,
    title: 'Sube en el ranking',
    text: 'Registra resultados y sigue tu progreso dentro de cada temporada.',
    bg: 'bg-[#ffdbd1] text-[#7e280f]',
  },
];

const plans = [
  { name: 'Gratis', price: '0', period: '€', features: ['Perfil de jugador', 'Buscar rivales', 'Partidos abiertos', 'Ranking básico'] },
  { name: 'Competidor', price: '9', period: '€/mes', featured: true, features: ['Partidos ilimitados', 'Reservas guardadas', 'Estadísticas', 'Retos directos'] },
  { name: 'Club', price: '29', period: '€/mes', features: ['Panel administrador', 'Temporadas', 'Pistas', 'Inscripciones'] },
];

const testimonials = [
  'Encontré gente de mi nivel en Oviedo en dos días.',
  'El ranking motiva y hace que cada partido tenga gracia.',
  'Para organizar ligas pequeñas es comodísimo.',
];

export default function Landing({ onLogin, onRegister }: LandingProps) {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    statsService.checkHealth().then(setApiOnline);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8f9fa] text-[#191c1d] antialiased">
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_3px_rgba(0,0,0,0.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#014390] p-2 text-white">
              <Trophy className="h-5 w-5" />
            </span>
            <span className="text-xl font-black uppercase italic tracking-tight text-[#014390]">
              Oviedo<span className="text-[#576500]">Tenis</span>
            </span>
          </button>

          <div className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
            <a href="#como-funciona" className="text-[#434751] hover:text-[#014390]">Cómo funciona</a>
            <a href="#funciones" className="text-[#434751] hover:text-[#014390]">Funciones</a>
            <a href="#precios" className="text-[#434751] hover:text-[#014390]">Precios</a>
            <a href="#opiniones" className="text-[#434751] hover:text-[#014390]">Opiniones</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={onRegister} className="hidden rounded-xl border-2 border-[#014390] bg-white px-5 py-2.5 text-[13px] font-bold text-[#014390] hover:bg-[#014390] hover:text-white sm:inline-flex">
              Registrarse
            </button>
            <button onClick={onLogin} className="flex items-center gap-2 rounded-xl bg-[#d0ed00] px-6 py-2.5 text-[13px] font-bold text-[#414c00] shadow-lg shadow-[#d0ed00]/20 hover:bg-[#b8d300]">
              Entrar a jugar <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>

      <section className="relative flex min-h-screen items-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-white via-white/90 to-white/20" />
          <img className="h-full w-full object-cover" src="/images/portada-alcaraz-sinner.jpg" alt="Partido de tenis entre dos jugadores" />
        </div>

        <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 pt-24 md:grid-cols-2">
          <div className="space-y-7">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#014390]/15 bg-[#014390]/8 px-4 py-2">
                <MapPin className="h-3.5 w-3.5 text-[#014390]" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#014390]">Oviedo · Asturias</span>
              </div>
              <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                apiOnline === null ? 'border-slate-200 bg-slate-100 text-slate-500' : apiOnline ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'
              }`}>
                <span className={`h-2.5 w-2.5 rounded-full ${apiOnline ? 'bg-emerald-500' : apiOnline === false ? 'bg-red-500' : 'bg-slate-400'}`} />
                {apiOnline === null ? 'Comprobando API' : apiOnline ? 'Backend conectado' : 'Backend desconectado'}
              </div>
            </div>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight text-[#014390] md:text-[62px]">
              Encuentra rivales<br />de tu nivel y<br />
              <span className="relative text-[#576500]">
                juega ya.
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                  <path d="M2 8 C50 2, 150 2, 198 8" stroke="#d0ed00" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-[#434751]">
              OviedoTenis conecta a jugadores amateur de toda la zona. Elige tu nivel,
              busca rivales cerca de ti y organiza partidos en pistas locales.
            </p>

            <div className="flex flex-col items-start gap-4 pt-1 sm:flex-row">
              <button onClick={onLogin} className="group flex items-center gap-2 rounded-xl bg-[#014390] px-8 py-4 font-bold text-white shadow-xl shadow-[#014390]/15 transition hover:-translate-y-0.5 hover:bg-[#2b5ba9]">
                Buscar rival ahora <Search className="h-5 w-5 transition group-hover:translate-x-1" />
              </button>
              <a href="#como-funciona" className="rounded-xl border-2 border-[#737782] px-8 py-[14px] font-bold text-[#191c1d] hover:border-[#014390] hover:bg-[#edeeef] hover:text-[#014390]">
                ¿Cómo funciona?
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#737782]">Tu nivel:</span>
              {['Principiante', 'Intermedio', 'Avanzado'].map((level) => (
                <span key={level} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#014390] shadow-sm">
                  {level}
                </span>
              ))}
            </div>
          </div>

          <div className="relative hidden h-[520px] items-center justify-center lg:flex">
            {players.map((player, index) => (
              <div
                key={player.name}
                className="absolute w-60 rounded-2xl border border-slate-100 bg-white p-5 shadow-2xl"
                style={{
                  top: index === 0 ? '20px' : index === 1 ? '180px' : '340px',
                  right: index === 0 ? '0' : index === 1 ? '100px' : '20px',
                }}
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#014390] text-sm font-bold text-white">
                    {player.name.split(' ').map((word) => word[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#191c1d]">{player.name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-[#737782]">
                      <MapPin className="h-3 w-3" /> {player.zone}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`${player.color} rounded-full px-2 py-1 text-[10px] font-bold`}>{player.level}</span>
                  <span className="text-xs font-semibold text-[#434751]">{player.wins} victorias</span>
                </div>
                <button className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#014390]/8 py-2 text-xs font-bold text-[#014390] transition hover:bg-[#014390] hover:text-white">
                  <Swords className="h-3.5 w-3.5" /> Retar
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="bg-white px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Así de fácil" title="3 pasos para jugar" />
          <div className="grid gap-10 md:grid-cols-3">
            {[
              ['Crea tu perfil', 'Regístrate, indica tu nivel de juego y tu zona preferida para jugar.', <UserPlus className="h-7 w-7" />],
              ['Encuentra rivales', 'Filtra por nivel, zona y disponibilidad. Reta a quien quieras.', <Search className="h-7 w-7" />],
              ['A jugar', 'Elige pista y hora, juega tu partido y registra el resultado.', <Swords className="h-7 w-7" />],
            ].map(([title, text, icon], index) => (
              <div key={String(title)} className="text-center">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#d8e2ff] text-[#014390] shadow-lg">
                  {icon}
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#014390] text-[10px] font-black text-white">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#191c1d]">{title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-[#434751]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="funciones" className="bg-[#014390] px-6 py-28 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
          <div className="space-y-8">
            <SectionHeader eyebrow="Funciones clave" title="Todo para competir" dark />
            <div className="space-y-5">
              {features.map((feature) => (
                <div key={feature.title} className="flex gap-4 rounded-2xl p-4 transition hover:bg-white/5">
                  <div className={`${feature.bg} h-fit flex-shrink-0 rounded-xl p-3`}>{feature.icon}</div>
                  <div>
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#adc6ff]">{feature.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-white p-1.5 text-[#014390]"><Trophy className="h-4 w-4" /></div>
                <span className="text-sm font-black uppercase italic">OviedoTenis</span>
              </div>
              <span className="rounded-full bg-[#d0ed00] px-3 py-1 text-xs font-black text-[#414c00]">Intermedio</span>
            </div>
            <div className="space-y-3">
              {['Sofía R.', 'Diego M.', 'Laura F.'].map((name, index) => (
                <div key={name} className="flex items-center gap-3 rounded-xl bg-white p-3 text-[#191c1d]">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#014390]/10 text-xs font-bold text-[#014390]">
                    {name.split(' ').map((w) => w[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{name}</p>
                    <p className="text-[11px] text-[#737782]">{index + 2} km · {12 + index * 4} victorias</p>
                  </div>
                  <button className="rounded-lg bg-[#014390] px-3 py-1.5 text-[11px] font-bold text-white">Retar</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 text-center md:grid-cols-4">
          {[
            [<Users className="h-7 w-7" />, '247+', 'Jugadores activos'],
            [<Swords className="h-7 w-7" />, '1830', 'Partidos jugados'],
            [<MapPin className="h-7 w-7" />, '14', 'Zonas en Oviedo'],
            [<Heart className="h-7 w-7" />, '98%', 'Repiten experiencia'],
          ].map(([icon, value, label]) => (
            <div key={String(label)} className="space-y-3 rounded-3xl bg-[#f8f9fa] p-6">
              <div className="flex justify-center text-[#014390]">{icon}</div>
              <p className="text-4xl font-black text-[#014390]">{value}</p>
              <p className="text-sm font-semibold text-[#434751]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="precios" className="bg-[#edeeef] px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="Planes para todos" title="Elige tu plan" />
          <div className="grid gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.name} className={`rounded-3xl p-8 shadow-lg ${plan.featured ? 'bg-[#014390] text-white md:scale-105' : 'bg-white text-[#191c1d]'}`}>
                {plan.featured && <span className="rounded-full bg-[#d0ed00] px-3 py-1 text-xs font-black text-[#414c00]">Más popular</span>}
                <h3 className="mt-5 text-xl font-bold">{plan.name}</h3>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-5xl font-black">{plan.price}</span>
                  <span className={`text-sm font-semibold ${plan.featured ? 'text-[#adc6ff]' : 'text-[#737782]'}`}>{plan.period}</span>
                </div>
                <button onClick={onLogin} className={`mt-6 w-full rounded-xl py-3.5 font-bold ${plan.featured ? 'bg-[#d0ed00] text-[#414c00]' : 'border border-slate-200 bg-[#f8f9fa] text-[#191c1d]'}`}>
                  Empezar
                </button>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <Check className={`mt-0.5 h-4 w-4 ${plan.featured ? 'text-[#d0ed00]' : 'text-[#576500]'}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="opiniones" className="bg-white px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeader eyebrow="La comunidad habla" title="Opiniones de jugadores" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((text, index) => (
              <div key={text} className="rounded-3xl bg-[#f8f9fa] p-8">
                <div className="mb-5 flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-[#d0ed00] text-[#d0ed00]" />)}
                </div>
                <p className="text-lg font-medium leading-relaxed">"{text}"</p>
                <p className="mt-6 text-sm font-bold text-[#014390]">Jugador {index + 1}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-6 py-28 text-white">
        <div className="absolute inset-0">
          <div className="absolute inset-0 z-10 bg-[#014390]/88" />
          <img src="/images/portada-alcaraz-sinner.jpg" alt="" className="h-full w-full object-cover" />
        </div>
        <div className="relative z-20 mx-auto max-w-3xl space-y-8 text-center">
          <h2 className="text-4xl font-black leading-tight md:text-6xl">¿Quién será tu próximo rival?</h2>
          <p className="mx-auto max-w-xl text-lg text-white/80">Regístrate gratis, elige tu nivel y empieza a competir hoy contra jugadores de Oviedo.</p>
          <button onClick={onLogin} className="inline-flex items-center gap-2 rounded-xl bg-[#d0ed00] px-10 py-4 text-lg font-bold text-[#191e00] shadow-xl hover:bg-[#b8d300]">
            Buscar mi primer rival <Flame className="h-5 w-5" />
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-[#014390] p-1.5 text-white"><Trophy className="h-4 w-4" /></div>
            <span className="text-sm font-black uppercase italic text-[#014390]">OviedoTenis</span>
          </div>
          <p className="text-xs text-[#737782]">© {new Date().getFullYear()} OviedoTenis · Oviedo, Asturias</p>
        </div>
      </footer>
    </div>
  );
}

function SectionHeader({ eyebrow, title, dark = false }: { eyebrow: string; title: string; dark?: boolean }) {
  return (
    <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
      <div className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 ${dark ? 'bg-white/10' : 'bg-[#014390]/8'}`}>
        <Sparkles className={`h-3.5 w-3.5 ${dark ? 'text-[#d0ed00]' : 'text-[#014390]'}`} />
        <span className={`text-xs font-bold uppercase tracking-widest ${dark ? 'text-[#d0ed00]' : 'text-[#014390]'}`}>{eyebrow}</span>
      </div>
      <h2 className={`text-4xl font-black md:text-5xl ${dark ? 'text-white' : 'text-[#014390]'}`}>{title}</h2>
      <div className={`mx-auto h-1 w-16 rounded-full ${dark ? 'bg-[#d0ed00]' : 'bg-[#576500]'}`} />
    </div>
  );
}
