package com.oviedotenis.controller;

import com.oviedotenis.model.Jugador;
import com.oviedotenis.service.JugadorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador sencillo para iniciar sesión como jugador o administrador.
 *
 * <p>Para este proyecto local no se usa seguridad avanzada. El backend valida
 * email y contraseña y devuelve el rol para que el frontend muestre la vista
 * correspondiente.</p>
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private JugadorService jugadorService;

    @Value("${oviedotenis.admin.email:admin@oviedotenis.com}")
    private String adminEmail;

    @Value("${oviedotenis.admin.password:admin123}")
    private String adminPassword;

    /**
     * Valida credenciales de administrador o de jugador.
     *
     * @param request email, contraseña y rol solicitado.
     * @return rol autenticado y datos del jugador cuando corresponde.
     */
    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        if ("admin".equals(request.role)) {
            if (!adminEmail.equalsIgnoreCase(request.email) || !adminPassword.equals(request.password)) {
                throw new IllegalArgumentException("Credenciales de administrador incorrectas");
            }
            return new LoginResponse("admin", null);
        }

        Jugador jugador = jugadorService.validarLoginJugador(request.email, request.password);
        return new LoginResponse("player", jugador);
    }

    /** Datos enviados desde el formulario de login. */
    public static class LoginRequest {
        public String email;
        public String password;
        public String role;
    }

    /** Respuesta mínima que usa el frontend para decidir la vista. */
    public static class LoginResponse {
        public String role;
        public Jugador jugador;

        public LoginResponse(String role, Jugador jugador) {
            this.role = role;
            this.jugador = jugador;
        }
    }
}
