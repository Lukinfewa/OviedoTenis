package com.oviedotenis.service;

import com.oviedotenis.model.Clasificacion;
import com.oviedotenis.model.Jugador;
import com.oviedotenis.model.Partido;
import com.oviedotenis.model.Pista;
import com.oviedotenis.model.Temporada;
import com.oviedotenis.repository.ClasificacionRepository;
import com.oviedotenis.repository.InscripcionRepository;
import com.oviedotenis.repository.PartidoRepository;
import com.oviedotenis.repository.PistaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
/**
 * Servicio de partidos de liguilla.
 * Genera cruces round-robin, permite ajustar agenda y registra resultados
 * actualizando automáticamente la clasificación de la temporada.
 */
public class PartidoService {

    @Autowired
    private PartidoRepository partidoRepository;

    @Autowired
    private ClasificacionRepository clasificacionRepository;

    @Autowired
    private InscripcionRepository inscripcionRepository;

    @Autowired
    private JugadorService jugadorService;

    @Autowired
    private PistaService pistaService;

    @Autowired
    private PistaRepository pistaRepository;

    @Autowired
    private TemporadaService temporadaService;

    /**
     * Obtiene todos los partidos asociados a una temporada.
     */
    public List<Partido> obtenerPorTemporada(int idTemporada) {
        return partidoRepository.findByTemporadaIdTemporada(idTemporada);
    }

    /**
     * Genera cruces si la temporada todavía no tiene partidos.
     */
    @Transactional
    public List<Partido> generarCrucesTemporada(int idTemporada) {
        return generarCrucesTemporada(idTemporada, false);
    }

    /**
     * Genera o regenera cruces todos contra todos.
     * Al forzar, solo se permite regenerar si no hay resultados registrados.
     */
    @Transactional
    public List<Partido> generarCrucesTemporada(int idTemporada, boolean forzar) {
        Temporada temporada = temporadaService.obtenerPorId(idTemporada);

        List<Partido> existentes = partidoRepository.findByTemporadaIdTemporada(idTemporada);
        if (!existentes.isEmpty() && !forzar) {
            return partidoRepository.findByTemporadaIdTemporada(idTemporada);
        }

        if (forzar && existentes.stream().anyMatch(partido -> partido.getEstado() != Partido.EstadoPartido.programado)) {
            throw new IllegalStateException("No se pueden regenerar cruces si ya hay partidos con resultado");
        }

        if (forzar && !existentes.isEmpty()) {
            partidoRepository.deleteByTemporadaIdTemporada(idTemporada);
        }

        List<Jugador> inscritos = inscripcionRepository.findByTemporadaIdTemporada(idTemporada)
                .stream()
                .map(inscripcion -> inscripcion.getJugador())
                .toList();

        if (inscritos.size() < 2) {
            throw new IllegalStateException("Se necesitan al menos dos jugadores para generar cruces");
        }

        Pista pista = pistaRepository.findByDisponibleTrue()
                .stream()
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("No hay pistas disponibles para generar cruces"));

        int jornada = 0;
        for (int i = 0; i < inscritos.size(); i++) {
            for (int j = i + 1; j < inscritos.size(); j++) {
                Partido partido = new Partido();
                partido.setJugadorLocal(inscritos.get(i));
                partido.setJugadorVisitante(inscritos.get(j));
                partido.setPista(pista);
                partido.setTemporada(temporada);
                partido.setFechaHora(temporada.getFechaInicio().plusDays(jornada).atTime(LocalTime.of(19, 0)));
                partido.setSetsLocal(0);
                partido.setSetsVisitante(0);
                partido.setEstado(Partido.EstadoPartido.programado);
                partidoRepository.save(partido);
                jornada += 1;
            }
        }

        temporada.setFase(Temporada.FaseTemporada.liguilla);
        return partidoRepository.findByTemporadaIdTemporada(idTemporada);
    }

    /**
     * Cambia pista y fecha de un partido programado desde el panel admin.
     */
    public Partido actualizarAgendaAdmin(int idPartido, int idPista, LocalDateTime fechaHora) {
        Partido partido = obtenerPorId(idPartido);

        if (partido.getEstado() != Partido.EstadoPartido.programado) {
            throw new IllegalStateException("Solo se puede editar agenda de partidos programados");
        }

        Pista pista = pistaService.obtenerPorId(idPista);
        if (!pista.isDisponible()) {
            throw new IllegalStateException("La pista seleccionada no esta disponible");
        }

        partido.setPista(pista);
        partido.setFechaHora(fechaHora);
        return partidoRepository.save(partido);
    }

    /**
     * Devuelve los partidos programados para los próximos siete días.
     */
    public List<Partido> obtenerProximosPartidos() {
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime limite = ahora.plusDays(7);

        return partidoRepository.findByEstadoAndFechaHoraBetweenOrderByFechaHoraAsc(
                Partido.EstadoPartido.programado,
                ahora,
                limite
        );
    }

    /**
     * Obtiene un partido por id o lanza error de negocio si no existe.
     */
    public Partido obtenerPorId(int idPartido) {
        return partidoRepository.findById(idPartido)
                .orElseThrow(() -> new RuntimeException("Partido no encontrado con ID: " + idPartido));
    }

    // Programar partido con validaciones
    public Partido programarPartido(int idJugadorLocal,
                                    int idJugadorVisitante,
                                    int idPista,
                                    int idTemporada,
                                    LocalDateTime fechaHora) {

        // Regla 1: un jugador no puede jugar contra sí mismo
        if (idJugadorLocal == idJugadorVisitante) {
            throw new IllegalArgumentException("Un jugador no puede enfrentarse contra sí mismo");
        }

        Jugador local = jugadorService.obtenerPorId(idJugadorLocal);
        Jugador visitante = jugadorService.obtenerPorId(idJugadorVisitante);
        Pista pista = pistaService.obtenerPorId(idPista);
        Temporada temporada = temporadaService.obtenerPorId(idTemporada);

        // Regla 2: la temporada debe estar activa
        if (temporada.getEstado() == Temporada.EstadoTemporada.finalizada) {
            throw new IllegalStateException("No se pueden programar partidos en una temporada finalizada");
        }

        // Regla 3: la pista debe estar disponible
        if (!pista.isDisponible()) {
            throw new IllegalStateException("La pista seleccionada no está disponible");
        }

        // Regla 4: ambos jugadores deben estar inscritos en la temporada
        validarJugadorInscrito(idJugadorLocal, idTemporada);
        validarJugadorInscrito(idJugadorVisitante, idTemporada);

        Partido partido = new Partido();
        partido.setJugadorLocal(local);
        partido.setJugadorVisitante(visitante);
        partido.setPista(pista);
        partido.setTemporada(temporada);
        partido.setFechaHora(fechaHora);
        partido.setSetsLocal(0);
        partido.setSetsVisitante(0);
        partido.setEstado(Partido.EstadoPartido.programado);

        return partidoRepository.save(partido);
    }

    // Registrar resultado y actualizar clasificación en una sola transacción
    @SuppressWarnings("null")
    @Transactional
    public Partido registrarResultado(int idPartido,
                                      int setsLocal,
                                      int setsVisitante,
                                      Partido.EstadoPartido estado) {

        Partido partido = obtenerPorId(idPartido);

        // Regla 1: no se puede registrar resultado dos veces
        if (partido.getEstado() == Partido.EstadoPartido.jugado ||
                partido.getEstado() == Partido.EstadoPartido.walkover) {
            throw new IllegalStateException("Este partido ya tiene resultado registrado");
        }

        // Regla 2: sets no negativos
        if (setsLocal < 0 || setsVisitante < 0) {
            throw new IllegalArgumentException("Los sets no pueden ser negativos");
        }

        // Regla 3: en tenis no hay empate
        if (setsLocal == setsVisitante) {
            throw new IllegalArgumentException("Un partido de tenis no puede terminar empatado");
        }

        if (estado == null) {
            estado = Partido.EstadoPartido.jugado;
        }

        if (estado != Partido.EstadoPartido.jugado &&
                estado != Partido.EstadoPartido.walkover) {
            throw new IllegalArgumentException("El estado debe ser jugado o walkover");
        }

        partido.setSetsLocal(setsLocal);
        partido.setSetsVisitante(setsVisitante);
        partido.setEstado(estado);

        int idTemporada = partido.getTemporada().getIdTemporada();
        int idLocal = partido.getJugadorLocal().getIdJugador();
        int idVisitante = partido.getJugadorVisitante().getIdJugador();

        Clasificacion clasificacionLocal = obtenerClasificacion(idLocal, idTemporada);
        Clasificacion clasificacionVisitante = obtenerClasificacion(idVisitante, idTemporada);

        if (setsLocal > setsVisitante) {
            actualizarGanador(clasificacionLocal);
            actualizarPerdedor(clasificacionVisitante);
        } else {
            actualizarGanador(clasificacionVisitante);
            actualizarPerdedor(clasificacionLocal);
        }

        partidoRepository.save(partido);
        clasificacionRepository.save(clasificacionLocal);
        clasificacionRepository.save(clasificacionVisitante);

        return partido;
    }

    private void validarJugadorInscrito(int idJugador, int idTemporada) {
        boolean inscrito = inscripcionRepository
                .existsByJugadorIdJugadorAndTemporadaIdTemporada(idJugador, idTemporada);

        if (!inscrito) {
            throw new IllegalStateException(
                    "El jugador " + idJugador + " no está inscrito en la temporada " + idTemporada
            );
        }
    }

    private Clasificacion obtenerClasificacion(int idJugador, int idTemporada) {
        return clasificacionRepository
                .findByJugadorIdJugadorAndTemporadaIdTemporada(idJugador, idTemporada)
                .orElseThrow(() -> new RuntimeException(
                        "No existe clasificación para el jugador " + idJugador +
                                " en la temporada " + idTemporada
                ));
    }

    private void actualizarGanador(Clasificacion c) {
        c.setPuntos(c.getPuntos() + 3);
        c.setPartidosJugados(c.getPartidosJugados() + 1);
        c.setPartidosGanados(c.getPartidosGanados() + 1);
    }

    private void actualizarPerdedor(Clasificacion c) {
        c.setPuntos(c.getPuntos() + 1);
        c.setPartidosJugados(c.getPartidosJugados() + 1);
        c.setPartidosPerdidos(c.getPartidosPerdidos() + 1);
    }
}
