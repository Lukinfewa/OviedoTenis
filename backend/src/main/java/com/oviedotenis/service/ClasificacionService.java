package com.oviedotenis.service;

import com.oviedotenis.model.Clasificacion;
import com.oviedotenis.repository.ClasificacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Servicio de consulta de clasificaciones.
 */
@Service
public class ClasificacionService {

    @Autowired
    private ClasificacionRepository clasificacionRepository;

    /**
     * Obtiene la clasificación de una temporada ordenada por puntos.
     *
     * @param idTemporada identificador de la liguilla.
     * @return lista de posiciones de la clasificación.
     */
    public List<Clasificacion> obtenerRankingPorTemporada(int idTemporada) {
        return clasificacionRepository.findByTemporadaIdTemporadaOrderByPuntosDesc(idTemporada);
    }
}
