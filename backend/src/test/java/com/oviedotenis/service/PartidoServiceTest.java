package com.oviedotenis.service;

import com.oviedotenis.model.*;
import com.oviedotenis.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PartidoServiceTest {

    @Mock
    private PartidoRepository partidoRepository;
    @Mock
    private ClasificacionRepository clasificacionRepository;
    @Mock
    private InscripcionRepository inscripcionRepository;
    @Mock
    private JugadorService jugadorService;
    @Mock
    private PistaService pistaService;
    @Mock
    private TemporadaService temporadaService;

    @InjectMocks
    private PartidoService partidoService;

    private Jugador jugadorLocal;
    private Jugador jugadorVisitante;
    private Pista pista;
    private Temporada temporada;
    private Clasificacion clasificacionLocal;
    private Clasificacion clasificacionVisitante;

    @BeforeEach
    void setUp() {
        // Jugadores
        jugadorLocal = new Jugador();
        jugadorLocal.setIdJugador(1);
        jugadorLocal.setNombre("Carlos");

        jugadorVisitante = new Jugador();
        jugadorVisitante.setIdJugador(2);
        jugadorVisitante.setNombre("Rafa");

        // Pista disponible
        pista = new Pista();
        pista.setIdPista(1);
        pista.setNombre("Pista Central");
        pista.setDisponible(true);

        // Temporada activa
        temporada = new Temporada();
        temporada.setIdTemporada(1);
        temporada.setNombre("Liga 2025");
        temporada.setEstado(Temporada.EstadoTemporada.activa);

        // Clasificaciones iniciales (0 puntos)
        clasificacionLocal = new Clasificacion();
        clasificacionLocal.setIdClasificacion(1);
        clasificacionLocal.setJugador(jugadorLocal);
        clasificacionLocal.setTemporada(temporada);
        clasificacionLocal.setPuntos(0);
        clasificacionLocal.setPartidosJugados(0);
        clasificacionLocal.setPartidosGanados(0);
        clasificacionLocal.setPartidosPerdidos(0);

        clasificacionVisitante = new Clasificacion();
        clasificacionVisitante.setIdClasificacion(2);
        clasificacionVisitante.setJugador(jugadorVisitante);
        clasificacionVisitante.setTemporada(temporada);
        clasificacionVisitante.setPuntos(0);
        clasificacionVisitante.setPartidosJugados(0);
        clasificacionVisitante.setPartidosGanados(0);
        clasificacionVisitante.setPartidosPerdidos(0);
    }

    @Test
    void programarPartido_CuandoMismoJugador_DebeLanzarExcepcion() {
        // Given + When + Then
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> partidoService.programarPartido(1, 1, 1, 1, LocalDateTime.now())
        );

        assertEquals("Un jugador no puede enfrentarse contra sí mismo", exception.getMessage());
    }

    @Test
    void programarPartido_CuandoTemporadaFinalizada_DebeLanzarExcepcion() {
        // Given
        temporada.setEstado(Temporada.EstadoTemporada.finalizada);
        when(jugadorService.obtenerPorId(1)).thenReturn(jugadorLocal);
        when(jugadorService.obtenerPorId(2)).thenReturn(jugadorVisitante);
        when(temporadaService.obtenerPorId(1)).thenReturn(temporada);

        // When + Then
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> partidoService.programarPartido(1, 2, 1, 1, LocalDateTime.now())
        );

        assertTrue(exception.getMessage().contains("temporada finalizada"));
    }

    @Test
    void registrarResultado_CuandoGanaLocal_DebeSumar3PuntosAY1AlVisitante() throws Exception {
        // Given: Partido programado
        Partido partido = new Partido();
        partido.setIdPartido(1);
        partido.setJugadorLocal(jugadorLocal);
        partido.setJugadorVisitante(jugadorVisitante);
        partido.setTemporada(temporada);
        partido.setPista(pista);
        partido.setEstado(Partido.EstadoPartido.programado);
        partido.setSetsLocal(0);
        partido.setSetsVisitante(0);

        when(partidoRepository.findById(1)).thenReturn(Optional.of(partido));
        when(clasificacionRepository.findByJugadorIdJugadorAndTemporadaIdTemporada(1, 1))
                .thenReturn(Optional.of(clasificacionLocal));
        when(clasificacionRepository.findByJugadorIdJugadorAndTemporadaIdTemporada(2, 1))
                .thenReturn(Optional.of(clasificacionVisitante));

        // When: Gana local 2-1
        Partido resultado = partidoService.registrarResultado(1, 2, 1, Partido.EstadoPartido.jugado);

        // Then: Local 3 puntos, Visitante 1 punto
        assertEquals(Partido.EstadoPartido.jugado, resultado.getEstado());
        assertEquals(2, resultado.getSetsLocal());
        assertEquals(1, resultado.getSetsVisitante());

        // Verificar que se actualizaron las clasificaciones
        assertEquals(3, clasificacionLocal.getPuntos()); // Ganador
        assertEquals(1, clasificacionLocal.getPartidosGanados());
        assertEquals(1, clasificacionVisitante.getPuntos()); // Perdedor
        assertEquals(1, clasificacionVisitante.getPartidosPerdidos());
    }

    @Test
    void registrarResultado_CuandoSetsIguales_DebeLanzarExcepcion() {
        // Given
        Partido partido = new Partido();
        partido.setIdPartido(1);
        partido.setJugadorLocal(jugadorLocal);
        partido.setJugadorVisitante(jugadorVisitante);
        partido.setTemporada(temporada);
        partido.setEstado(Partido.EstadoPartido.programado);

        when(partidoRepository.findById(1)).thenReturn(Optional.of(partido));

        // When + Then
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> partidoService.registrarResultado(1, 2, 2, Partido.EstadoPartido.jugado)
        );

        assertEquals("Un partido de tenis no puede terminar empatado", exception.getMessage());
    }

    @Test
    void registrarResultado_CuandoSetsNegativos_DebeLanzarExcepcion() {
        // Given
        Partido partido = new Partido();
        partido.setIdPartido(1);
        partido.setEstado(Partido.EstadoPartido.programado);

        when(partidoRepository.findById(1)).thenReturn(Optional.of(partido));

        // When + Then
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> partidoService.registrarResultado(1, -1, 2, Partido.EstadoPartido.jugado)
        );

        assertTrue(exception.getMessage().contains("negativos"));
    }
}