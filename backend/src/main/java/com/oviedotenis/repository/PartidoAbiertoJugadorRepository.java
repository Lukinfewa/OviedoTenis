package com.oviedotenis.repository;

import com.oviedotenis.model.PartidoAbiertoJugador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
/**
 * Repositorio JPA para participantes de partidos abiertos.
 */
public interface PartidoAbiertoJugadorRepository extends JpaRepository<PartidoAbiertoJugador, Integer> {

    boolean existsByPartidoAbiertoIdPartidoAbiertoAndJugadorIdJugador(Integer idPartidoAbierto, Integer idJugador);

    Optional<PartidoAbiertoJugador> findByPartidoAbiertoIdPartidoAbiertoAndJugadorIdJugador(Integer idPartidoAbierto, Integer idJugador);

    List<PartidoAbiertoJugador> findByJugadorIdJugadorOrderByFechaUnionDesc(Integer idJugador);
}
