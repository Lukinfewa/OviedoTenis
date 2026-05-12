INSERT IGNORE INTO pista (id_pista, nombre, superficie, interior, disponible) VALUES
(1, 'Pista Tenis Centro Asturiano', 'dura', false, true),
(2, 'Club Tenis Oviedo', 'tierra', false, true),
(3, 'Parque del Oeste', 'dura', false, true),
(4, 'Pista Tenis El Cristo', 'tierra', true, true),
(5, 'Pista Tenis San Lázaro', 'dura', false, true),
(6, 'Pista Tenis La Corredoria', 'dura', false, true)
ON DUPLICATE KEY UPDATE
nombre = VALUES(nombre),
superficie = VALUES(superficie),
interior = VALUES(interior),
disponible = VALUES(disponible);

INSERT IGNORE INTO temporada (
    id_temporada,
    nombre,
    fecha_inicio,
    fecha_fin,
    estado,
    cupo_maximo,
    dias_limite_partido,
    fase,
    club,
    nivel,
    regalo,
    premio,
    normas
) VALUES
(1, 'Liga Primavera Oviedo 2025', '2026-05-16', '2026-06-14', 'activa', 8, 7, 'inscripcion', 'OviedoTenis', '0-7', 'Grip de bienvenida', 'Trofeo para campeones', 'Liga local por grupos. El administrador crea la liga y gestiona sus partidos.'),
(2, 'Torneo Otoño Oviedo 2024', '2026-09-01', '2026-12-15', 'finalizada', 16, 7, 'finalizada', 'OviedoTenis', '0-7', 'Sin regalo', 'Trofeo final', 'Torneo de ejemplo para enseñar una liga finalizada.')
ON DUPLICATE KEY UPDATE
nombre = VALUES(nombre),
fecha_inicio = VALUES(fecha_inicio),
fecha_fin = VALUES(fecha_fin),
estado = VALUES(estado),
cupo_maximo = VALUES(cupo_maximo),
dias_limite_partido = VALUES(dias_limite_partido),
fase = VALUES(fase),
club = VALUES(club),
nivel = VALUES(nivel),
regalo = VALUES(regalo),
premio = VALUES(premio),
normas = VALUES(normas);
