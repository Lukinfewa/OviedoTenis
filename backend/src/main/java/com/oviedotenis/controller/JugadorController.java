package com.oviedotenis.controller;

import com.oviedotenis.model.Jugador;
import com.oviedotenis.service.JugadorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jugadores")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para alta, edición, borrado y consulta de jugadores.
 */
public class JugadorController {

    @Autowired
    private JugadorService jugadorService;

    @GetMapping
    public List<Jugador> listarTodos() {
        return jugadorService.obtenerTodos();
    }

    @GetMapping("/{id}")
    public Jugador obtenerPorId(@PathVariable int id) {
        return jugadorService.obtenerPorId(id);
    }

    @GetMapping("/nivel/{nivel}")
    public List<Jugador> buscarPorNivel(@PathVariable Jugador.NivelJugador nivel) {
        return jugadorService.buscarPorNivel(nivel);
    }

    @PostMapping
    public ResponseEntity<Jugador> crear(@RequestBody Jugador jugador) {
        Jugador creado = jugadorService.crearJugador(jugador);
        return ResponseEntity.ok(creado);
    }

    @PutMapping("/{id}")
    public Jugador actualizar(@PathVariable int id, @RequestBody Jugador jugador) {
        return jugadorService.actualizarJugador(id, jugador);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable int id) {
        jugadorService.eliminarJugador(id);
        return ResponseEntity.ok("Jugador eliminado correctamente");
    }
}
