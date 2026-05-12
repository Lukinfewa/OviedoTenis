import { useEffect, useState } from 'react';
import Landing from './components/Landing';
import CRM from './components/CRM';
import PlayerDashboard from './components/PlayerDashboard';
import AuthAccess from './components/AuthAccess';
import type { AuthResult } from './services/api';
import type { Jugador } from './types';

type Screen = 'landing' | 'auth';
const sessionStorageKey = 'oviedoTenis:session';

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [authRole, setAuthRole] = useState<'player' | 'admin'>('player');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isPlayerMode, setIsPlayerMode] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<Jugador | null>(null);

  const playerFallback: Jugador = {
    id_jugador: 1,
    nombre: 'Jugador',
    apellidos: 'Demo',
    email: 'jugador.demo@oviedotenis.com',
    telefono: '600111222',
    nivel: 'avanzado',
    fecha_registro: '2025-01-15',
    genero: 'masculino',
  };

  const openAuth = (role: 'player' | 'admin', mode: 'login' | 'register' = 'login') => {
    setAuthRole(role);
    setAuthMode(role === 'admin' ? 'login' : mode);
    setScreen('auth');
  };

  useEffect(() => {
    const saved = window.localStorage.getItem(sessionStorageKey);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as AuthResult;
      if (parsed.role === 'admin') {
        setIsLoggedIn(true);
        setIsPlayerMode(false);
        return;
      }

      if (parsed.role === 'player' && parsed.jugador) {
        setCurrentPlayer(parsed.jugador);
        setIsPlayerMode(true);
      }
    } catch {
      window.localStorage.removeItem(sessionStorageKey);
    }
  }, []);

  const handleAuthSuccess = (login: AuthResult) => {
    window.localStorage.setItem(sessionStorageKey, JSON.stringify(login));

    if (login.role === 'admin') {
      setIsLoggedIn(true);
      setIsPlayerMode(false);
      setCurrentPlayer(null);
      setScreen('landing');
      return;
    }

    setCurrentPlayer(login.jugador ?? playerFallback);
    setIsPlayerMode(true);
    setIsLoggedIn(false);
    setScreen('landing');
  };

  const handleLogout = () => {
    window.localStorage.removeItem(sessionStorageKey);
    setIsLoggedIn(false);
    setIsPlayerMode(false);
    setCurrentPlayer(null);
    setScreen('landing');
  };

  if (isPlayerMode) {
    return (
      <PlayerDashboard
        jugador={currentPlayer ?? playerFallback}
        onLogout={handleLogout}
      />
    );
  }

  if (isLoggedIn) {
    return <CRM onLogout={handleLogout} />;
  }

  if (screen === 'auth') {
    return (
      <AuthAccess
        initialRole={authRole}
        initialMode={authMode}
        onBack={() => setScreen('landing')}
        onLoggedIn={handleAuthSuccess}
      />
    );
  }

  return (
    <Landing
      onLogin={() => openAuth('player')}
      onRegister={() => openAuth('player', 'register')}
    />
  );
}
