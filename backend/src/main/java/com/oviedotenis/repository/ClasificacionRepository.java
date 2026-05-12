package com.oviedotenis.repository;

import com.oviedotenis.model.Clasificacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
/**
 * Repositorio JPA para clasificación de temporadas.
 */
public interface ClasificacionRepository extends JpaRepository<Clasificacion, Integer> {

    // Q1 — Clasificación de una temporada (ordenada por puntos descendente)
    List<Clasificacion> findByTemporadaIdTemporadaOrderByPuntosDesc(int idTemporada);

    // Buscar la fila concreta de un jugador en una temporada
    Optional<Clasificacion> findByJugadorIdJugadorAndTemporadaIdTemporada(int idJugador, int idTemporada);
}
