package com.oviedotenis.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "temporada")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
/**
 * Liguilla o temporada competitiva gestionada por administración.
 * Define cupo, fechas, fase, premios y normas que después se usan para generar
 * cruces y clasificaciones.
 */
public class Temporada {

    /** Identificador interno de la temporada. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_temporada")
    private int idTemporada;

    /** Nombre público de la liguilla. */
    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre;

    /** Primer día del periodo competitivo. */
    @Column(name = "fecha_inicio", nullable = false)
    private LocalDate fechaInicio;

    @Column(name = "fecha_fin", nullable = false)
    private LocalDate fechaFin;

    /** Estado general de la temporada. */
    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false)
    private EstadoTemporada estado;

    @Column(name = "cupo_maximo", nullable = false)
    private int cupoMaximo;

    /** Días recomendados para completar cada partido. */
    @Column(name = "dias_limite_partido", nullable = false)
    private int diasLimitePartido;

    /** Fase actual: inscripción, liguilla, eliminatoria o finalizada. */
    @Enumerated(EnumType.STRING)
    @Column(name = "fase", nullable = false)
    private FaseTemporada fase;

    @Column(name = "club", length = 100)
    private String club;

    @Column(name = "nivel", length = 20)
    private String nivel;

    @Column(name = "regalo", length = 150)
    private String regalo;

    @Column(name = "premio", length = 150)
    private String premio;

    @Column(name = "normas", columnDefinition = "TEXT")
    private String normas;

    public enum EstadoTemporada {
        activa, finalizada
    }

    public enum FaseTemporada {
        inscripcion, liguilla, eliminatoria, finalizada
    }
}
