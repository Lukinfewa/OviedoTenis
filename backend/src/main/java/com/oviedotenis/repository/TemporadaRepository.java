package com.oviedotenis.repository;

import com.oviedotenis.model.Temporada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
/**
 * Repositorio JPA para temporadas y liguillas.
 */
public interface TemporadaRepository extends JpaRepository<Temporada, Integer> {

    List<Temporada> findByEstado(Temporada.EstadoTemporada estado);
}