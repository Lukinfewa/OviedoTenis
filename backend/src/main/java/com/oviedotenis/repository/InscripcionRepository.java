package com.oviedotenis.repository;

import com.oviedotenis.model.Inscripcion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;



@Repository
/**
 * Repositorio JPA para inscripciones en liguillas.
 */
public interface InscripcionRepository extends JpaRepository<Inscripcion, Integer> {

    List<Inscripcion> findByTemporadaIdTemporada(int idTemporada);

    List<Inscripcion> findByJugadorIdJugador(int idJugador);

    boolean existsByJugadorIdJugadorAndTemporadaIdTemporada(int idJugador, int idTemporada);

    long countByTemporadaIdTemporada(int idTemporada);
}