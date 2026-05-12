package com.oviedotenis.repository;

import com.oviedotenis.model.Partido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
/**
 * Repositorio JPA para partidos oficiales de liguilla.
 */
public interface PartidoRepository extends JpaRepository<Partido, Integer> {

    List<Partido> findByTemporadaIdTemporada(int idTemporada);

    void deleteByTemporadaIdTemporada(int idTemporada);

    List<Partido> findByEstadoAndFechaHoraBetweenOrderByFechaHoraAsc(
            Partido.EstadoPartido estado,
            LocalDateTime ahora,
            LocalDateTime limite
    );

}
