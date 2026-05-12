package com.oviedotenis.controller;

import com.oviedotenis.model.Partido;
import com.oviedotenis.service.PartidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/partidos")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para partidos de liguilla, agenda y resultados oficiales.
 */
public class PartidoController {

    @Autowired
    private PartidoService partidoService;

    @GetMapping("/temporada/{idTemporada}")
    public List<Partido> obtenerPorTemporada(@PathVariable int idTemporada) {
        return partidoService.obtenerPorTemporada(idTemporada);
    }

    @PostMapping("/temporada/{idTemporada}/generar-cruces")
    public List<Partido> generarCruces(@PathVariable int idTemporada,
                                       @RequestParam(defaultValue = "false") boolean forzar) {
        return partidoService.generarCrucesTemporada(idTemporada, forzar);
    }

    @GetMapping("/proximos")
    public List<Partido> proximosPartidos() {
        return partidoService.obtenerProximosPartidos();
    }

    @PostMapping
    public ResponseEntity<Partido> programar(@RequestBody Map<String, Object> body) {
        int idJugadorLocal = (int) body.get("idJugadorLocal");
        int idJugadorVisitante = (int) body.get("idJugadorVisitante");
        int idPista = (int) body.get("idPista");
        int idTemporada = (int) body.get("idTemporada");
        LocalDateTime fechaHora = LocalDateTime.parse((String) body.get("fechaHora"));

        Partido partido = partidoService.programarPartido(
                idJugadorLocal, idJugadorVisitante, idPista, idTemporada, fechaHora
        );

        return ResponseEntity.ok(partido);
    }

    @PatchMapping("/{idPartido}/resultado")
    public Partido registrarResultado(@PathVariable int idPartido,
                                      @RequestBody Map<String, Object> body) {
        int setsLocal = (int) body.getOrDefault("setsLocal", 0);
        int setsVisitante = (int) body.getOrDefault("setsVisitante", 0);

        String estadoStr = (String) body.getOrDefault("estado", "jugado");
        Partido.EstadoPartido estado = Partido.EstadoPartido.valueOf(estadoStr);

        return partidoService.registrarResultado(idPartido, setsLocal, setsVisitante, estado);
    }

    @PutMapping("/{idPartido}/admin/agenda")
    public Partido actualizarAgenda(@PathVariable int idPartido, @RequestBody Map<String, Object> body) {
        int idPista = (int) body.get("idPista");
        LocalDateTime fechaHora = LocalDateTime.parse((String) body.get("fechaHora"));
        return partidoService.actualizarAgendaAdmin(idPartido, idPista, fechaHora);
    }
}
