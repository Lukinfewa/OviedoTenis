package com.oviedotenis.service;

import com.oviedotenis.model.Temporada;
import com.oviedotenis.repository.TemporadaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
/**
 * Servicio de negocio para crear, editar y cerrar liguillas.
 */
public class TemporadaService {

    @Autowired
    private TemporadaRepository temporadaRepository;

    public List<Temporada> obtenerTodas() {
        return temporadaRepository.findAll();
    }

    public List<Temporada> obtenerActivas() {
        return temporadaRepository.findByEstado(Temporada.EstadoTemporada.activa);
    }

    public Temporada obtenerPorId(int id) {
        return temporadaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Temporada no encontrada"));
    }

    @SuppressWarnings("null")
    public Temporada crearTemporada(Temporada temporada) {
        validarTemporada(temporada);
        aplicarValoresPorDefecto(temporada);
        return temporadaRepository.save(temporada);
    }

    public Temporada actualizarTemporada(int id, Temporada datosNuevos) {
        Temporada temporada = obtenerPorId(id);
        temporada.setNombre(datosNuevos.getNombre());
        temporada.setFechaInicio(datosNuevos.getFechaInicio());
        temporada.setFechaFin(datosNuevos.getFechaFin());
        temporada.setCupoMaximo(datosNuevos.getCupoMaximo());
        temporada.setDiasLimitePartido(datosNuevos.getDiasLimitePartido());
        temporada.setClub(datosNuevos.getClub());
        temporada.setNivel(datosNuevos.getNivel());
        temporada.setRegalo(datosNuevos.getRegalo());
        temporada.setPremio(datosNuevos.getPremio());
        temporada.setNormas(datosNuevos.getNormas());

        if (datosNuevos.getEstado() != null) {
            temporada.setEstado(datosNuevos.getEstado());
        }

        if (datosNuevos.getFase() != null) {
            temporada.setFase(datosNuevos.getFase());
        }

        validarTemporada(temporada);
        aplicarValoresPorDefecto(temporada);
        return temporadaRepository.save(temporada);
    }

    public Temporada finalizarTemporada(int id) {
        Temporada temporada = obtenerPorId(id);

        if (temporada.getEstado() == Temporada.EstadoTemporada.finalizada) {
            throw new IllegalStateException("La temporada ya esta finalizada");
        }

        temporada.setEstado(Temporada.EstadoTemporada.finalizada);
        temporada.setFase(Temporada.FaseTemporada.finalizada);
        return temporadaRepository.save(temporada);
    }

    @SuppressWarnings("null")
    public void eliminarTemporada(int id) {
        temporadaRepository.delete(obtenerPorId(id));
    }

    private void validarTemporada(Temporada temporada) {
        if (temporada.getFechaFin().isBefore(temporada.getFechaInicio())) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la de inicio");
        }

        if (temporada.getCupoMaximo() < 4) {
            throw new IllegalArgumentException("El cupo minimo debe ser de 4 jugadores");
        }

        if (temporada.getDiasLimitePartido() < 1) {
            throw new IllegalArgumentException("El plazo minimo por partido es de 1 dia");
        }
    }

    private void aplicarValoresPorDefecto(Temporada temporada) {
        if (temporada.getEstado() == null) {
            temporada.setEstado(Temporada.EstadoTemporada.activa);
        }

        if (temporada.getFase() == null) {
            temporada.setFase(Temporada.FaseTemporada.inscripcion);
        }

        if (temporada.getClub() == null || temporada.getClub().isBlank()) {
            temporada.setClub("OviedoTenis");
        }

        if (temporada.getNivel() == null || temporada.getNivel().isBlank()) {
            temporada.setNivel("0-7");
        }
    }
}
