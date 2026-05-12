package com.oviedotenis.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
/**
 * Endpoint simple de salud usado para comprobar que el backend está disponible.
 */
public class HealthController {

    @GetMapping("/health")
    public String health() {
        return "OviedoTenis API funcionando correctamente";
    }
}
