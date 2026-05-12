package com.oviedotenis.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "pista")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
/**
 * Entidad que representa una pista de tenis gestionada por la aplicación.
 */
public class Pista {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pista")
    private int idPista;

    @Column(name = "nombre", nullable = false, length = 50)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(name = "superficie", nullable = false)
    private Superficie superficie;

    @Column(name = "interior")
    private boolean interior;

    @Column(name = "disponible")
    private boolean disponible;

    public enum Superficie {
        tierra, hierba, dura
    }
}
