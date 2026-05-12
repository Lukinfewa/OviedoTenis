package com.oviedotenis.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "partido_abierto")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
/**
 * Partido publicado por un jugador para que otros puedan unirse.
 * Puede ser competitivo o amistoso y mantiene el flujo de propuesta/confirmación
 * de resultado para reducir marcadores no fiables.
 */
public class PartidoAbierto {

    /** Identificador interno del partido abierto. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_partido_abierto")
    private Integer idPartidoAbierto;

    /** Jugador que publica el partido y puede cancelarlo. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_creador", nullable = false)
    private Jugador creador;

    /** Pista gestionada asociada cuando se conoce. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_pista")
    private Pista pista;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_temporada")
    private Temporada temporada;

    /** Fecha y hora propuestas para jugar. */
    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;

    /** Duración en minutos del partido. */
    @Column(name = "duracion_minutos")
    private Integer duracionMinutos = 90;

    @Column(name = "nivel_minimo", precision = 3, scale = 2)
    private BigDecimal nivelMinimo = BigDecimal.valueOf(1.00);

    @Column(name = "nivel_maximo", precision = 3, scale = 2)
    private BigDecimal nivelMaximo = BigDecimal.valueOf(7.00);

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo")
    private TipoPartido tipo = TipoPartido.competitivo;

    @Enumerated(EnumType.STRING)
    @Column(name = "genero")
    private GeneroPartido genero = GeneroPartido.todos;

    @Column(name = "plazas_totales")
    private Integer plazasTotales = 4;

    @Column(name = "plazas_ocupadas")
    private Integer plazasOcupadas = 1;

    /** Estado operativo que decide si se muestra o no en la vista jugador. */
    @Enumerated(EnumType.STRING)
    @Column(name = "estado")
    private EstadoPartido estado = EstadoPartido.abierto;

    @Column(name = "pista_nombre", length = 100)
    private String pistaNombre;

    @Column(name = "pista_direccion", length = 200)
    private String pistaDireccion;

    @Column(name = "whatsapp_contacto", length = 255)
    private String whatsappContacto;

    @Column(name = "notas")
    private String notas;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @Column(name = "sets_creador")
    private Integer setsCreador;

    @Column(name = "sets_rival")
    private Integer setsRival;

    /** Primer jugador que propone marcador. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resultado_propuesto_por")
    private Jugador resultadoPropuestoPor;

    /** Segundo jugador que confirma el mismo marcador. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resultado_confirmado_por")
    private Jugador resultadoConfirmadoPor;

    /** Participantes apuntados al partido. */
    @OneToMany(mappedBy = "partidoAbierto", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PartidoAbiertoJugador> jugadores = new ArrayList<>();

    public enum TipoPartido {
        competitivo,
        amistoso
    }

    public enum GeneroPartido {
        todos,
        hombres,
        mujeres,
        mixto
    }

    public enum EstadoPartido {
        abierto,
        completo,
        jugado,
        cancelado
    }
}
