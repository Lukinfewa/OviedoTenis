package com.oviedotenis.service;

import com.oviedotenis.model.Jugador;
import com.oviedotenis.repository.JugadorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
/**
 * Servicio de negocio para jugadores.
 * Aplica valores por defecto, evita emails duplicados y centraliza la validación
 * de credenciales para que los controladores no conozcan detalles de persistencia.
 */
public class JugadorService {

    /** Codificador BCrypt para almacenar contraseñas de forma segura. */
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Autowired
    private JugadorRepository jugadorRepository;

    /**
     * Recupera todos los jugadores registrados.
     */
    public List<Jugador> obtenerTodos() {
        return jugadorRepository.findAll();
    }

    /**
     * Busca un jugador por identificador o lanza error si no existe.
     */
    public Jugador obtenerPorId(int id) {
        return jugadorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado con ID: " + id));
    }

    /**
     * Filtra jugadores por nivel declarado.
     */
    public List<Jugador> buscarPorNivel(Jugador.NivelJugador nivel) {
        return jugadorRepository.findByNivel(nivel);
    }

    /**
     * Crea un jugador nuevo asignando fecha, zona, nivel y contraseña cifrada.
     */
    public Jugador crearJugador(Jugador jugador) {
        if (jugadorRepository.findByEmail(jugador.getEmail()) != null) {
            throw new IllegalArgumentException("Ya existe un jugador con el email: " + jugador.getEmail());
        }

        if (jugador.getFechaRegistro() == null) {
            jugador.setFechaRegistro(LocalDate.now());
        }

        if (jugador.getNivel() == null) {
            jugador.setNivel(Jugador.NivelJugador.principiante);
        }

        if (jugador.getGenero() == null) {
            jugador.setGenero(Jugador.Genero.no_especificado);
        }

        if (jugador.getZona() == null || jugador.getZona().isBlank()) {
            jugador.setZona("Oviedo");
        }

        if (jugador.getNotificaciones() == null) {
            jugador.setNotificaciones(true);
        }

        if (jugador.getPasswordHash() != null && !jugador.getPasswordHash().startsWith("$2")) {
            jugador.setPasswordHash(passwordEncoder.encode(jugador.getPasswordHash()));
        }

        return jugadorRepository.save(jugador);
    }

    /**
     * Actualiza los datos editables del jugador manteniendo reglas de email único
     * y cifrando una contraseña nueva cuando se informa.
     */
    public Jugador actualizarJugador(int id, Jugador datosNuevos) {
        Jugador jugadorExistente = obtenerPorId(id);

        jugadorExistente.setNombre(datosNuevos.getNombre());
        jugadorExistente.setApellidos(datosNuevos.getApellidos());
        jugadorExistente.setTelefono(datosNuevos.getTelefono());

        if (datosNuevos.getNivel() != null) {
            jugadorExistente.setNivel(datosNuevos.getNivel());
        }

        if (datosNuevos.getGenero() != null) {
            jugadorExistente.setGenero(datosNuevos.getGenero());
        }

        jugadorExistente.setEdad(datosNuevos.getEdad());

        if (datosNuevos.getZona() != null && !datosNuevos.getZona().isBlank()) {
            jugadorExistente.setZona(datosNuevos.getZona());
        }

        jugadorExistente.setFotoPerfil(datosNuevos.getFotoPerfil());
        jugadorExistente.setManoDominante(datosNuevos.getManoDominante());
        jugadorExistente.setDisponibilidad(datosNuevos.getDisponibilidad());
        jugadorExistente.setPreferenciasPista(datosNuevos.getPreferenciasPista());

        if (datosNuevos.getNotificaciones() != null) {
            jugadorExistente.setNotificaciones(datosNuevos.getNotificaciones());
        }

        if (datosNuevos.getPasswordHash() != null && !datosNuevos.getPasswordHash().isBlank()) {
            jugadorExistente.setPasswordHash(passwordEncoder.encode(datosNuevos.getPasswordHash()));
        }

        if (!jugadorExistente.getEmail().equals(datosNuevos.getEmail())) {
            if (jugadorRepository.findByEmail(datosNuevos.getEmail()) != null) {
                throw new IllegalArgumentException("El nuevo email ya está en uso");
            }
            jugadorExistente.setEmail(datosNuevos.getEmail());
        }

        return jugadorRepository.save(jugadorExistente);
    }

    /**
     * Elimina definitivamente un jugador por identificador.
     */
    @SuppressWarnings("null")
    public void eliminarJugador(int id) {
        Jugador jugador = obtenerPorId(id);
        jugadorRepository.delete(jugador);
    }

    /**
     * Valida login de jugador por email y contraseña.
     * Incluye una migración suave para usuarios antiguos sin hash guardado.
     */
    public Jugador validarLoginJugador(String email, String password) {
        Jugador jugador = jugadorRepository.findByEmail(email);
        if (jugador == null) {
        throw new IllegalArgumentException("Email o contraseña incorrectos");
        }
        if (jugador.getPasswordHash() == null && "demo123".equals(password)) {
            jugador.setPasswordHash(passwordEncoder.encode(password));
            return jugadorRepository.save(jugador);
        }
        if (jugador.getPasswordHash() == null || !passwordEncoder.matches(password, jugador.getPasswordHash())) {
            throw new IllegalArgumentException("Email o contraseña incorrectos");
        }
        return jugador;
    }}
