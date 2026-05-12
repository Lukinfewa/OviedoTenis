package com.oviedotenis.controller;

import com.oviedotenis.model.PartidoAbierto;
import com.oviedotenis.service.PartidoAbiertoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/partidos-abiertos")
@CrossOrigin(origins = "*")
/**
 * Endpoint REST para partidos abiertos publicados por jugadores y gestionados por admin.
 */
public class PartidoAbiertoController {

    @Autowired
    private PartidoAbiertoService partidoAbiertoService;

    @GetMapping
    public List<PartidoAbierto> listarAbiertos() {
        return partidoAbiertoService.listarAbiertos();
    }

    @GetMapping("/todos")
    public List<PartidoAbierto> listarTodos() {
        return partidoAbiertoService.listarTodos();
    }

    @GetMapping("/jugador/{idJugador}")
    public List<PartidoAbierto> listarPorJugador(@PathVariable Integer idJugador) {
        return partidoAbiertoService.listarPorJugador(idJugador);
    }

    @GetMapping("/{id}")
    public PartidoAbierto obtenerDetalle(@PathVariable Integer id) {
        return partidoAbiertoService.obtenerPorId(id);
    }

    @PostMapping
    public PartidoAbierto crear(@RequestBody CrearPartidoRequest request) {
        PartidoAbierto partido = new PartidoAbierto();

        partido.setFechaHora(request.fechaHora);
        partido.setDuracionMinutos(request.duracionMinutos);
        partido.setNivelMinimo(request.nivelMinimo);
        partido.setNivelMaximo(request.nivelMaximo);
        partido.setGenero(request.genero);
        partido.setTipo(request.tipo);
        partido.setPlazasTotales(request.plazasTotales);
        partido.setPistaNombre(request.pistaNombre);
        partido.setPistaDireccion(request.pistaDireccion);
        partido.setWhatsappContacto(request.whatsappContacto);
        partido.setNotas(request.notas);

        return partidoAbiertoService.crearPartido(partido, request.idCreador);
    }

    @PostMapping("/{id}/unirse")
    public PartidoAbierto unirse(@PathVariable Integer id, @RequestBody UnirseRequest request) {
        return partidoAbiertoService.unirse(id, request.idJugador);
    }

    @PostMapping("/{id}/abandonar")
    public PartidoAbierto abandonar(@PathVariable Integer id, @RequestBody UnirseRequest request) {
        return partidoAbiertoService.abandonar(id, request.idJugador);
    }

    @PatchMapping("/{id}/cancelar")
    public PartidoAbierto cancelar(@PathVariable Integer id, @RequestParam Integer idJugador) {
        return partidoAbiertoService.cancelar(id, idJugador);
    }

    @PatchMapping("/{id}/admin/cancelar")
    public PartidoAbierto cancelarAdmin(@PathVariable Integer id) {
        return partidoAbiertoService.cancelarAdmin(id);
    }

    @PutMapping("/{id}/admin")
    public PartidoAbierto actualizarAdmin(@PathVariable Integer id, @RequestBody CrearPartidoRequest request) {
        PartidoAbierto partido = new PartidoAbierto();
        partido.setFechaHora(request.fechaHora);
        partido.setDuracionMinutos(request.duracionMinutos);
        partido.setNivelMinimo(request.nivelMinimo);
        partido.setNivelMaximo(request.nivelMaximo);
        partido.setGenero(request.genero);
        partido.setTipo(request.tipo);
        partido.setPlazasTotales(request.plazasTotales);
        partido.setPistaNombre(request.pistaNombre);
        partido.setPistaDireccion(request.pistaDireccion);
        partido.setWhatsappContacto(request.whatsappContacto);
        partido.setNotas(request.notas);
        return partidoAbiertoService.actualizarAdmin(id, partido, request.idCreador);
    }

    @DeleteMapping("/{id}/admin")
    public void eliminarAdmin(@PathVariable Integer id) {
        partidoAbiertoService.eliminarAdmin(id);
    }

    @PatchMapping("/{id}/jugado")
    public PartidoAbierto marcarJugado(@PathVariable Integer id,
                                       @RequestParam(required = false) Integer idJugador,
                                       @RequestBody ResultadoRequest request) {
        Integer jugador = request.idJugador != null ? request.idJugador : idJugador;
        return partidoAbiertoService.registrarResultado(id, jugador, request.setsCreador, request.setsRival);
    }

    public static class CrearPartidoRequest {
        public Integer idCreador;
        public java.time.LocalDateTime fechaHora;
        public Integer duracionMinutos;
        public java.math.BigDecimal nivelMinimo;
        public java.math.BigDecimal nivelMaximo;
        public PartidoAbierto.GeneroPartido genero;
        public PartidoAbierto.TipoPartido tipo;
        public Integer plazasTotales;
        public String pistaNombre;
        public String pistaDireccion;
        public String whatsappContacto;
        public String notas;
    }

    public static class UnirseRequest {
        public Integer idJugador;
    }

    public static class ResultadoRequest {
        public Integer idJugador;
        public Integer setsCreador;
        public Integer setsRival;
    }
}
