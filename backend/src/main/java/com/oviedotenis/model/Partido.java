package com.oviedotenis.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "partido")
/**
 * Entidad de partido oficial generado dentro de una liguilla.
 */
public class Partido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_partido")
    private int idPartido;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jugador_local", nullable = false)
    private Jugador jugadorLocal;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jugador_visitante", nullable = false)
    private Jugador jugadorVisitante;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_pista", nullable = false)
    private Pista pista;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_temporada", nullable = false)
    private Temporada temporada;

    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;

    @Column(name = "sets_local")
    private int setsLocal;

    @Column(name = "sets_visitante")
    private int setsVisitante;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false)
    private EstadoPartido estado;

    public enum EstadoPartido {
        programado, jugado, walkover
    }
}