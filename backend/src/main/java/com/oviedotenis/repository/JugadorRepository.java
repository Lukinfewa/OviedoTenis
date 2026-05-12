package com.oviedotenis.repository;

import com.oviedotenis.model.Jugador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
/**
 * Repositorio JPA para jugadores y búsquedas por email o nivel.
 */
public interface JugadorRepository extends JpaRepository<Jugador, Integer> {

    List<Jugador> findByNivel(Jugador.NivelJugador nivel);

    Jugador findByEmail(String email);
}
