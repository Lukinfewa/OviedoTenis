package com.oviedotenis.service;

import com.oviedotenis.model.Inscripcion;
import com.oviedotenis.model.Jugador;
import com.oviedotenis.model.Temporada;
import com.oviedotenis.model.Clasificacion;
import com.oviedotenis.repository.InscripcionRepository;
import com.oviedotenis.repository.ClasificacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
/**
 * Servicio de negocio para apuntar y retirar jugadores de liguillas.
 */
public class InscripcionService {

    @Autowired
    private InscripcionRepository inscripcionRepository;

    @Autowired
    private ClasificacionRepository clasificacionRepository;

    @Autowired
    private JugadorService jugadorService;

    @Autowired
    private TemporadaService temporadaService;

    @Autowired
    private PartidoService partidoService;

    public List<Inscripcion> obtenerPorTemporada(int idTemporada) {
        return inscripcionRepository.findByTemporadaIdTemporada(idTemporada);
    }

    // @Transactional asegura que si algo falla, se deshace todo
    @Transactional
    public Inscripcion inscribirJugador(int idJugador, int idTemporada) {
        Jugador jugador = jugadorService.obtenerPorId(idJugador);
        Temporada temporada = temporadaService.obtenerPorId(idTemporada);

        // Regla: La temporada debe estar activa
        if (temporada.getEstado() == Temporada.EstadoTemporada.finalizada) {
            throw new IllegalStateException("No te puedes inscribir en una temporada finalizada");
        }

        // Regla: Solo se puede inscribir en fase de inscripción
        if (temporada.getFase() != Temporada.FaseTemporada.inscripcion) {
            throw new IllegalStateException("La fase de inscripción ya ha terminado");
        }

        // Regla: No duplicados
        boolean yaInscrito = inscripcionRepository
                .existsByJugadorIdJugadorAndTemporadaIdTemporada(idJugador, idTemporada);
        if (yaInscrito) {
            throw new IllegalArgumentException("El jugador ya está inscrito en esta temporada");
        }

        // Regla: Comprobar cupo
        long inscritos = inscripcionRepository.countByTemporadaIdTemporada(idTemporada);
        if (inscritos >= temporada.getCupoMaximo()) {
            throw new IllegalStateException(
                    "La liga está llena (" + temporada.getCupoMaximo() + "/" + temporada.getCupoMaximo() + " jugadores)"
            );
        }

        // 1. Crear Inscripción
        Inscripcion inscripcion = new Inscripcion();
        inscripcion.setJugador(jugador);
        inscripcion.setTemporada(temporada);
        inscripcion.setFechaInscripcion(LocalDate.now());
        inscripcionRepository.save(inscripcion);

        // 2. Crear su fila en Clasificación a 0 puntos
        Clasificacion clasificacion = new Clasificacion();
        clasificacion.setJugador(jugador);
        clasificacion.setTemporada(temporada);
        clasificacion.setPuntos(0);
        clasificacion.setPartidosJugados(0);
        clasificacion.setPartidosGanados(0);
        clasificacion.setPartidosPerdidos(0);
        clasificacionRepository.save(clasificacion);

        long inscritosTrasAlta = inscripcionRepository.countByTemporadaIdTemporada(idTemporada);
        if (inscritosTrasAlta >= temporada.getCupoMaximo()) {
            partidoService.generarCrucesTemporada(idTemporada);
        }

        return inscripcion;
    }

    public void eliminarInscripcion(int idInscripcion) {
        Inscripcion inscripcion = inscripcionRepository.findById(idInscripcion)
                .orElseThrow(() -> new RuntimeException("Inscripción no encontrada"));

        Temporada temporada = inscripcion.getTemporada();

        if (temporada.getFase() != Temporada.FaseTemporada.inscripcion) {
            throw new IllegalStateException("No se puede eliminar un jugador una vez comenzada la liga");
        }

        // Eliminar también su clasificación
        clasificacionRepository.findByJugadorIdJugadorAndTemporadaIdTemporada(
                inscripcion.getJugador().getIdJugador(),
                temporada.getIdTemporada()
        ).ifPresent(clasificacionRepository::delete);

        inscripcionRepository.delete(inscripcion);
    }
}
