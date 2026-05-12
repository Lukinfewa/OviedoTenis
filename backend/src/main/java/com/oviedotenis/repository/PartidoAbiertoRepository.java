package com.oviedotenis.repository;

import com.oviedotenis.model.PartidoAbierto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
/**
 * Repositorio JPA para partidos abiertos.
 */
public interface PartidoAbiertoRepository extends JpaRepository<PartidoAbierto, Integer> {

    List<PartidoAbierto> findByEstadoOrderByFechaHoraAsc(PartidoAbierto.EstadoPartido estado);

    List<PartidoAbierto> findByEstadoInOrderByFechaHoraAsc(List<PartidoAbierto.EstadoPartido> estados);

    List<PartidoAbierto> findAllByOrderByFechaHoraAsc();
}
