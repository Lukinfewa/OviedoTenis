package com.oviedotenis.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "jugador")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
/**
 * Entidad principal de jugador.
 * Contiene datos de cuenta, perfil deportivo y preferencias usadas por el panel
 * de jugador y por la vista de administración.
 */
public class Jugador {

    /** Identificador interno del jugador. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_jugador")
    private Integer idJugador;

    /** Nombre visible del jugador. */
    @Column(name = "nombre", nullable = false, length = 50)
    private String nombre;

    /** Apellidos visibles del jugador. */
    @Column(name = "apellidos", nullable = false, length = 100)
    private String apellidos;

    /** Email único usado para login y contacto. */
    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "telefono", length = 15)
    private String telefono;

    /** Nivel deportivo declarado por el jugador. */
    @Enumerated(EnumType.STRING)
    @Column(name = "nivel", nullable = false)
    private NivelJugador nivel;

    @Column(name = "fecha_registro")
    private LocalDate fechaRegistro;

    @Enumerated(EnumType.STRING)
    @Column(name = "genero")
    private Genero genero = Genero.no_especificado;

    @Column(name = "edad")
    private Integer edad;

    @Column(name = "zona", length = 50)
    private String zona = "Oviedo";

    @Lob
    @Column(name = "foto_perfil", columnDefinition = "LONGTEXT")
    private String fotoPerfil;

    @Column(name = "mano_dominante", length = 20)
    private String manoDominante;

    @Column(name = "disponibilidad", length = 150)
    private String disponibilidad;

    @Column(name = "preferencias_pista", length = 200)
    private String preferenciasPista;

    /** Indica si el jugador quiere recibir avisos internos de actividad. */
    @Column(name = "notificaciones")
    private Boolean notificaciones = true;

    /** Hash BCrypt de contraseña; nunca se expone en respuestas JSON. */
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(name = "password_hash", length = 100)
    private String passwordHash;

    public enum NivelJugador {
        principiante,
        intermedio,
        avanzado
    }

    public enum Genero {
        masculino,
        femenino,
        no_especificado
    }
}
