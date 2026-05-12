package com.oviedotenis;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * OviedoTenis — Aplicación Spring Boot
 * Punto de entrada del backend de gestión de ligas de tenis.
 */
@SpringBootApplication
public class OviedoTenisApplication {

    public static void main(String[] args) {
        SpringApplication.run(OviedoTenisApplication.class, args);
        System.out.println("==========================================");
        System.out.println("  OviedoTenis Backend iniciado correctamente");
        System.out.println("  http://localhost:8081");
        System.out.println("==========================================");
    }
}
