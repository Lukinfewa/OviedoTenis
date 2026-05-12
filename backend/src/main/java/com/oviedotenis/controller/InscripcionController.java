package com.oviedotenis.controller;

import com.oviedotenis.model.Inscripcion;
import com.oviedotenis.service.InscripcionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inscripciones")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para gestionar inscripciones de jugadores en liguillas.
 */
public class InscripcionController {

    @Autowired
    private InscripcionService inscripcionService;

    @GetMapping("/temporada/{idTemporada}")
    public List<Inscripcion> obtenerPorTemporada(@PathVariable int idTemporada) {
        return inscripcionService.obtenerPorTemporada(idTemporada);
    }

    @PostMapping
    public ResponseEntity<Inscripcion> inscribir(@RequestBody Map<String, Integer> body) {
        int idJugador = body.get("idJugador");
        int idTemporada = body.get("idTemporada");

        Inscripcion inscripcion = inscripcionService.inscribirJugador(idJugador, idTemporada);
        return ResponseEntity.ok(inscripcion);
    }
    @DeleteMapping("/{idInscripcion}")
    public ResponseEntity<String> eliminar(@PathVariable int idInscripcion) {
        inscripcionService.eliminarInscripcion(idInscripcion);
        return ResponseEntity.ok("Inscripción eliminada correctamente");
    }

}