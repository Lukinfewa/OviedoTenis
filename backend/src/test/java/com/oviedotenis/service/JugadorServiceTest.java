package com.oviedotenis.service;

import com.oviedotenis.model.Jugador;
import com.oviedotenis.repository.JugadorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JugadorServiceTest {

    @Mock
    private JugadorRepository jugadorRepository;

    @InjectMocks
    private JugadorService jugadorService;

    private Jugador jugadorValido;

    @BeforeEach
    void setUp() {
        jugadorValido = new Jugador();
        jugadorValido.setIdJugador(1);
        jugadorValido.setNombre("Carlos");
        jugadorValido.setApellidos("Garcia");
        jugadorValido.setEmail("carlos@test.com");
        jugadorValido.setTelefono("600111222");
        jugadorValido.setNivel(Jugador.NivelJugador.avanzado);
        jugadorValido.setFechaRegistro(LocalDate.now());
    }

    @SuppressWarnings("null")
    @Test
    void crearJugador_CuandoEmailNoExiste_DebeGuardarCorrectamente() {
        // Given: El email no existe en la BD
        when(jugadorRepository.findByEmail("carlos@test.com")).thenReturn(null);
        when(jugadorRepository.save(any(Jugador.class))).thenReturn(jugadorValido);

        // When: Creamos el jugador
        Jugador resultado = jugadorService.crearJugador(jugadorValido);

        // Then: Se guarda correctamente
        assertNotNull(resultado);
        assertEquals("Carlos", resultado.getNombre());
        assertEquals("carlos@test.com", resultado.getEmail());
        verify(jugadorRepository, times(1)).save(any(Jugador.class));
    }

    @SuppressWarnings("null")
    @Test
    void crearJugador_CuandoEmailYaExiste_DebeLanzarExcepcion() {
        // Given: El email ya existe
        when(jugadorRepository.findByEmail("carlos@test.com")).thenReturn(jugadorValido);

        // When + Then: Lanza excepción
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> jugadorService.crearJugador(jugadorValido)
        );

        assertTrue(exception.getMessage().contains("Ya existe un jugador"));
        verify(jugadorRepository, never()).save(any(Jugador.class));
    }

    @Test
    void obtenerPorId_CuandoExiste_DebeRetornarJugador() {
        // Given
        when(jugadorRepository.findById(1)).thenReturn(Optional.of(jugadorValido));

        // When
        Jugador resultado = jugadorService.obtenerPorId(1);

        // Then
        assertNotNull(resultado);
        assertEquals(1, resultado.getIdJugador());
        assertEquals("Carlos", resultado.getNombre());
    }

    @Test
    void obtenerPorId_CuandoNoExiste_DebeLanzarExcepcion() {
        // Given
        when(jugadorRepository.findById(99)).thenReturn(Optional.empty());

        // When + Then
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> jugadorService.obtenerPorId(99)
        );

        assertTrue(exception.getMessage().contains("Jugador no encontrado"));
    }
}
