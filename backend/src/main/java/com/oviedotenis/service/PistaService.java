package com.oviedotenis.service;

import com.oviedotenis.model.Pista;
import com.oviedotenis.repository.PistaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
/**
 * Servicio de negocio para crear, editar y ocultar pistas.
 */
public class PistaService {

    @Autowired
    private PistaRepository pistaRepository;

    public List<Pista> obtenerTodas() {
        return pistaRepository.findAll();
    }

    public List<Pista> obtenerDisponibles() {
        return pistaRepository.findByDisponibleTrue();
    }

    public List<Pista> buscarPorSuperficie(Pista.Superficie superficie) {
        return pistaRepository.findBySuperficie(superficie);
    }

    public Pista obtenerPorId(int id) {
        return pistaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pista no encontrada con ID: " + id));
    }

    @SuppressWarnings("null")
    public Pista crearPista(Pista pista) {
        return pistaRepository.save(pista);
    }

    public Pista cambiarDisponibilidad(int idPista, boolean disponible) {
        Pista pista = obtenerPorId(idPista);
        pista.setDisponible(disponible);
        return pistaRepository.save(pista);
    }

    public Pista actualizarPista(int id, Pista datosNuevos) {
        Pista pista = obtenerPorId(id);
        pista.setNombre(datosNuevos.getNombre());
        pista.setSuperficie(datosNuevos.getSuperficie());
        pista.setInterior(datosNuevos.isInterior());
        pista.setDisponible(datosNuevos.isDisponible());
        return pistaRepository.save(pista);
    }

    @SuppressWarnings("null")
    public void eliminarPista(int id) {
        pistaRepository.delete(obtenerPorId(id));
    }
}
