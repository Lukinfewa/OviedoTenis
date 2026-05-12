package com.oviedotenis.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "clasificacion",
        uniqueConstraints = @UniqueConstraint(columnNames = {"id_jugador", "id_temporada"})
)
/**
 * Entidad con estadísticas acumuladas de un jugador dentro de una temporada.
 */
public class Clasificacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_clasificacion")
    private int idClasificacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jugador", nullable = false)
    private Jugador jugador;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_temporada", nullable = false)
    private Temporada temporada;

    @Column(name = "puntos")
    private int puntos;

    @Column(name = "partidos_jugados")
    private int partidosJugados;

    @Column(name = "partidos_ganados")
    private int partidosGanados;

    @Column(name = "partidos_perdidos")
    private int partidosPerdidos;
}
