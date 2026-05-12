package com.oviedotenis.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "partido_abierto_jugador",
        uniqueConstraints = @UniqueConstraint(columnNames = {"id_partido_abierto", "id_jugador"})
)
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
/**
 * Entidad de unión entre jugadores y partidos abiertos.
 */
public class PartidoAbiertoJugador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_partido_abierto", nullable = false)
    @JsonIgnore
    private PartidoAbierto partidoAbierto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jugador", nullable = false)
    private Jugador jugador;

    @Column(name = "fecha_union")
    private LocalDateTime fechaUnion = LocalDateTime.now();

    @JsonProperty("idPartidoAbiertoJugador")
    public Integer getIdPartidoAbiertoJugador() {
        return id;
    }
}
