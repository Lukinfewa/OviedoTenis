package com.oviedotenis.controller;

import com.oviedotenis.model.Pista;
import com.oviedotenis.service.PistaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pistas")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para administrar pistas disponibles.
 */
public class PistaController {

    @Autowired
    private PistaService pistaService;

    @GetMapping
    public List<Pista> listarTodas() {
        return pistaService.obtenerTodas();
    }

    @GetMapping("/disponibles")
    public List<Pista> listarDisponibles() {
        return pistaService.obtenerDisponibles();
    }

    @GetMapping("/superficie/{superficie}")
    public List<Pista> buscarPorSuperficie(@PathVariable Pista.Superficie superficie) {
        return pistaService.buscarPorSuperficie(superficie);
    }

    @PostMapping
    public ResponseEntity<Pista> crear(@RequestBody Pista pista) {
        return ResponseEntity.ok(pistaService.crearPista(pista));
    }

    @PatchMapping("/{id}/disponibilidad")
    public Pista cambiarDisponibilidad(@PathVariable int id, @RequestParam boolean disponible) {
        return pistaService.cambiarDisponibilidad(id, disponible);
    }

    @PutMapping("/{id}")
    public Pista actualizar(@PathVariable int id, @RequestBody Pista pista) {
        return pistaService.actualizarPista(id, pista);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable int id) {
        pistaService.eliminarPista(id);
        return ResponseEntity.ok("Pista eliminada correctamente");
    }
}
