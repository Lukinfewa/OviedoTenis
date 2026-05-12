package com.oviedotenis.service;

import com.oviedotenis.model.Jugador;
import com.oviedotenis.model.PartidoAbierto;
import com.oviedotenis.model.PartidoAbiertoJugador;
import com.oviedotenis.repository.JugadorRepository;
import com.oviedotenis.repository.PartidoAbiertoJugadorRepository;
import com.oviedotenis.repository.PartidoAbiertoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
/**
 * Gestiona los partidos abiertos que publican los jugadores.
 * Controla creación, plazas, uniones, cancelaciones y confirmación fiable
 * de resultados entre dos participantes.
 */
public class PartidoAbiertoService {

    @Autowired
    private PartidoAbiertoRepository partidoRepository;

    @Autowired
    private PartidoAbiertoJugadorRepository jugadorPartidoRepository;

    @Autowired
    private JugadorRepository jugadorRepository;

    /**
     * Lista partidos visibles para jugadores, excluyendo cancelados y jugados.
     */
    public List<PartidoAbierto> listarAbiertos() {
        return partidoRepository.findByEstadoInOrderByFechaHoraAsc(List.of(
                PartidoAbierto.EstadoPartido.abierto,
                PartidoAbierto.EstadoPartido.completo
        ));
    }

    /**
     * Lista todos los partidos para administración, incluidos cancelados.
     */
    public List<PartidoAbierto> listarTodos() {
        return partidoRepository.findAllByOrderByFechaHoraAsc();
    }

    /**
     * Devuelve el historial de partidos abiertos donde participa un jugador.
     */
    public List<PartidoAbierto> listarPorJugador(Integer idJugador) {
        return jugadorPartidoRepository.findByJugadorIdJugadorOrderByFechaUnionDesc(idJugador)
                .stream()
                .map(PartidoAbiertoJugador::getPartidoAbierto)
                .toList();
    }

    /**
     * Obtiene un partido abierto o informa de forma explícita si no existe.
     */
    @SuppressWarnings("null")
    public PartidoAbierto obtenerPorId(Integer id) {
        return partidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Partido abierto no encontrado"));
    }

    /**
     * Crea un partido abierto y apunta automáticamente al creador como primer jugador.
     */
    @SuppressWarnings("null")
    @Transactional
    public PartidoAbierto crearPartido(PartidoAbierto partido, Integer idCreador) {
        Jugador creador = jugadorRepository.findById(idCreador)
                .orElseThrow(() -> new RuntimeException("Creador no encontrado"));

        partido.setCreador(creador);

        if (partido.getFechaCreacion() == null) {
            partido.setFechaCreacion(LocalDateTime.now());
        }

        if (partido.getEstado() == null) {
            partido.setEstado(PartidoAbierto.EstadoPartido.abierto);
        }

        if (partido.getPlazasOcupadas() == null) {
            partido.setPlazasOcupadas(1);
        }

        if (partido.getPlazasTotales() == null) {
            partido.setPlazasTotales(4);
        }

        if (partido.getDuracionMinutos() == null) {
            partido.setDuracionMinutos(90);
        }

        if (partido.getNivelMinimo() == null) {
            partido.setNivelMinimo(BigDecimal.valueOf(1.00));
        }

        if (partido.getNivelMaximo() == null) {
            partido.setNivelMaximo(BigDecimal.valueOf(7.00));
        }

        if (partido.getTipo() == null) {
            partido.setTipo(PartidoAbierto.TipoPartido.competitivo);
        }

        if (partido.getGenero() == null) {
            partido.setGenero(PartidoAbierto.GeneroPartido.todos);
        }

        PartidoAbierto guardado = partidoRepository.save(partido);

        PartidoAbiertoJugador union = new PartidoAbiertoJugador();
        union.setPartidoAbierto(guardado);
        union.setJugador(creador);
        union.setFechaUnion(LocalDateTime.now());

        jugadorPartidoRepository.save(union);

        return guardado;
    }

    /**
     * Añade un jugador a un partido abierto validando cupo, duplicados y rango de nivel.
     */
    @Transactional
    public PartidoAbierto unirse(Integer idPartido, Integer idJugador) {
        PartidoAbierto partido = obtenerPorId(idPartido);

        if (partido.getEstado() != PartidoAbierto.EstadoPartido.abierto) {
            throw new IllegalStateException("El partido no está abierto");
        }

        if (partido.getPlazasOcupadas() >= partido.getPlazasTotales()) {
            throw new IllegalStateException("El partido está completo");
        }

        @SuppressWarnings("null")
        Jugador jugador = jugadorRepository.findById(idJugador)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado"));

        if (jugadorPartidoRepository.existsByPartidoAbiertoIdPartidoAbiertoAndJugadorIdJugador(idPartido, idJugador)) {
            throw new IllegalArgumentException("El jugador ya está unido a este partido");
        }

        PartidoAbiertoJugador union = new PartidoAbiertoJugador();
        union.setPartidoAbierto(partido);
        union.setJugador(jugador);
        union.setFechaUnion(LocalDateTime.now());

        jugadorPartidoRepository.save(union);

        partido.setPlazasOcupadas(partido.getPlazasOcupadas() + 1);

        if (partido.getPlazasOcupadas() >= partido.getPlazasTotales()) {
            partido.setEstado(PartidoAbierto.EstadoPartido.completo);
        }

        return partidoRepository.save(partido);
    }

    /**
     * Permite que un participante abandone un partido sin borrar al creador.
     */
    @SuppressWarnings("null")
    @Transactional
    public PartidoAbierto abandonar(Integer idPartido, Integer idJugador) {
        PartidoAbierto partido = obtenerPorId(idPartido);

        PartidoAbiertoJugador union = jugadorPartidoRepository
                .findByPartidoAbiertoIdPartidoAbiertoAndJugadorIdJugador(idPartido, idJugador)
                .orElseThrow(() -> new IllegalArgumentException("El jugador no está unido a este partido"));

        if (partido.getCreador().getIdJugador().equals(idJugador)) {
            throw new IllegalStateException("El creador debe cancelar el partido en vez de abandonarlo");
        }

        jugadorPartidoRepository.delete(union);
        partido.setPlazasOcupadas(Math.max(1, partido.getPlazasOcupadas() - 1));

        if (partido.getEstado() == PartidoAbierto.EstadoPartido.completo) {
            partido.setEstado(PartidoAbierto.EstadoPartido.abierto);
        }

        return partidoRepository.save(partido);
    }

    /**
     * Cancela un partido a petición de su creador.
     */
    public PartidoAbierto cancelar(Integer idPartido, Integer idJugador) {
        PartidoAbierto partido = obtenerPorId(idPartido);
        if (!partido.getCreador().getIdJugador().equals(idJugador)) {
            throw new IllegalStateException("Solo el creador puede cancelar este partido");
        }
        partido.setEstado(PartidoAbierto.EstadoPartido.cancelado);
        return partidoRepository.save(partido);
    }

    /**
     * Cancela un partido desde administración sin requerir ser creador.
     */
    public PartidoAbierto cancelarAdmin(Integer idPartido) {
        PartidoAbierto partido = obtenerPorId(idPartido);
        partido.setEstado(PartidoAbierto.EstadoPartido.cancelado);
        return partidoRepository.save(partido);
    }

    /**
     * Actualiza datos de un partido desde administración conservando coherencia de plazas y estado.
     */
    @Transactional
    public PartidoAbierto actualizarAdmin(Integer idPartido, PartidoAbierto datos, Integer idCreador) {
        PartidoAbierto partido = obtenerPorId(idPartido);

        if (idCreador != null && !partido.getCreador().getIdJugador().equals(idCreador)) {
            Jugador creador = jugadorRepository.findById(idCreador)
                    .orElseThrow(() -> new RuntimeException("Creador no encontrado"));
            partido.setCreador(creador);
        }

        partido.setFechaHora(datos.getFechaHora());
        partido.setDuracionMinutos(datos.getDuracionMinutos());
        partido.setNivelMinimo(datos.getNivelMinimo());
        partido.setNivelMaximo(datos.getNivelMaximo());
        partido.setGenero(datos.getGenero());
        partido.setTipo(datos.getTipo());
        partido.setPlazasTotales(Math.max(partido.getPlazasOcupadas(), datos.getPlazasTotales()));
        partido.setPistaNombre(datos.getPistaNombre());
        partido.setPistaDireccion(datos.getPistaDireccion());
        partido.setWhatsappContacto(datos.getWhatsappContacto());
        partido.setNotas(datos.getNotas());

        if (partido.getEstado() == PartidoAbierto.EstadoPartido.completo &&
                partido.getPlazasOcupadas() < partido.getPlazasTotales()) {
            partido.setEstado(PartidoAbierto.EstadoPartido.abierto);
        }

        if (partido.getEstado() == PartidoAbierto.EstadoPartido.abierto &&
                partido.getPlazasOcupadas() >= partido.getPlazasTotales()) {
            partido.setEstado(PartidoAbierto.EstadoPartido.completo);
        }

        return partidoRepository.save(partido);
    }

    /**
     * Borra definitivamente un partido abierto y sus relaciones de jugadores.
     */
    @SuppressWarnings("null")
    @Transactional
    public void eliminarAdmin(Integer idPartido) {
        PartidoAbierto partido = obtenerPorId(idPartido);
        partidoRepository.delete(partido);
    }

    /**
     * Registra o confirma un resultado.
     * El primer jugador propone marcador y otro participante debe confirmar el mismo resultado.
     */
    @SuppressWarnings("null")
    @Transactional
    public PartidoAbierto registrarResultado(Integer idPartido, Integer idJugador, Integer setsCreador, Integer setsRival) {
        PartidoAbierto partido = obtenerPorId(idPartido);

        if (partido.getEstado() == PartidoAbierto.EstadoPartido.cancelado) {
            throw new IllegalStateException("No se puede marcar como jugado un partido cancelado");
        }

        if (partido.getEstado() == PartidoAbierto.EstadoPartido.jugado) {
            throw new IllegalStateException("Este partido ya está marcado como jugado");
        }

        Jugador jugador = jugadorRepository.findById(idJugador)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado"));

        boolean participa = jugadorPartidoRepository.existsByPartidoAbiertoIdPartidoAbiertoAndJugadorIdJugador(idPartido, idJugador);
        if (!participa) {
            throw new IllegalStateException("Solo un jugador apuntado puede registrar o confirmar el resultado");
        }

        if (partido.getPlazasOcupadas() < 2) {
            throw new IllegalStateException("Necesitas al menos dos jugadores para registrar resultado");
        }

        validarMarcador(setsCreador, setsRival);

        if (partido.getResultadoPropuestoPor() == null) {
            partido.setSetsCreador(setsCreador);
            partido.setSetsRival(setsRival);
            partido.setResultadoPropuestoPor(jugador);
            return partidoRepository.save(partido);
        }

        if (partido.getResultadoPropuestoPor().getIdJugador().equals(idJugador)) {
            throw new IllegalStateException("El resultado debe confirmarlo otro jugador");
        }

        if (!partido.getSetsCreador().equals(setsCreador) || !partido.getSetsRival().equals(setsRival)) {
            throw new IllegalArgumentException("El resultado no coincide con el marcador propuesto por el otro jugador");
        }

        partido.setResultadoConfirmadoPor(jugador);
        partido.setEstado(PartidoAbierto.EstadoPartido.jugado);
        return partidoRepository.save(partido);
    }

    /**
     * Verifica que el marcador de sets sea compatible con un partido al mejor de tres.
     */
    private void validarMarcador(Integer setsCreador, Integer setsRival) {
        if (setsCreador == null || setsRival == null) {
            throw new IllegalArgumentException("Debes indicar los sets de ambos jugadores");
        }

        if (setsCreador < 0 || setsRival < 0 || setsCreador > 2 || setsRival > 2) {
            throw new IllegalArgumentException("Los sets deben estar entre 0 y 2");
        }

        if (setsCreador.equals(setsRival)) {
            throw new IllegalArgumentException("Un partido no puede terminar empatado a sets");
        }

        if (setsCreador != 2 && setsRival != 2) {
            throw new IllegalArgumentException("El ganador debe llegar a 2 sets");
        }
    }
}
