package com.oviedotenis.controller;

import com.oviedotenis.model.Clasificacion;
import com.oviedotenis.service.ClasificacionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controlador REST para consultar la clasificación de una liguilla.
 */
@RestController
@RequestMapping("/api/clasificacion")
@CrossOrigin(origins = "*")
public class ClasificacionController {

    @Autowired
    private ClasificacionService clasificacionService;

    /**
     * Devuelve el ranking de una temporada ordenado por puntos.
     *
     * @param idTemporada identificador de la liguilla.
     * @return clasificación de jugadores.
     */
    @GetMapping("/{idTemporada}")
    public List<Clasificacion> ranking(@PathVariable int idTemporada) {
        return clasificacionService.obtenerRankingPorTemporada(idTemporada);
    }
}
