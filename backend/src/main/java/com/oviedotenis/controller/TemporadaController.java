package com.oviedotenis.controller;

import com.oviedotenis.model.Temporada;
import com.oviedotenis.service.TemporadaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/temporadas")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para crear y administrar temporadas o liguillas.
 */
public class TemporadaController {

    @Autowired
    private TemporadaService temporadaService;

    @GetMapping
    public List<Temporada> listarTodas() {
        return temporadaService.obtenerTodas();
    }

    @GetMapping("/activas")
    public List<Temporada> listarActivas() {
        return temporadaService.obtenerActivas();
    }

    @GetMapping("/{id}")
    public Temporada obtenerPorId(@PathVariable int id) {
        return temporadaService.obtenerPorId(id);
    }

    @PostMapping
    public ResponseEntity<Temporada> crear(@RequestBody Temporada temporada) {
        return ResponseEntity.ok(temporadaService.crearTemporada(temporada));
    }

    @PutMapping("/{id}")
    public Temporada actualizar(@PathVariable int id, @RequestBody Temporada temporada) {
        return temporadaService.actualizarTemporada(id, temporada);
    }

    @PatchMapping("/{id}/finalizar")
    public Temporada finalizar(@PathVariable int id) {
        return temporadaService.finalizarTemporada(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable int id) {
        temporadaService.eliminarTemporada(id);
        return ResponseEntity.ok("Temporada eliminada correctamente");
    }
}
