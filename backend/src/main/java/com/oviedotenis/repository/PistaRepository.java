package com.oviedotenis.repository;

import com.oviedotenis.model.Pista;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
/**
 * Repositorio JPA para pistas de tenis.
 */
public interface PistaRepository extends JpaRepository<Pista, Integer> {

    List<Pista> findByDisponibleTrue();

    List<Pista> findBySuperficie(Pista.Superficie superficie);
}