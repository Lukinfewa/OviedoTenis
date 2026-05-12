-- Esquema SQL de OviedoTenis.
-- Este archivo sirve como apoyo para Docker/MySQL Workbench.
-- En la ejecución normal, Hibernate también puede crear o actualizar las tablas
-- gracias a spring.jpa.hibernate.ddl-auto=update.

CREATE DATABASE IF NOT EXISTS oviedotenis
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'admin_tenis'@'%' IDENTIFIED BY 'tenis_pass';
GRANT ALL PRIVILEGES ON oviedotenis.* TO 'admin_tenis'@'%';
FLUSH PRIVILEGES;

USE oviedotenis;

CREATE TABLE IF NOT EXISTS jugador (
    id_jugador INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefono VARCHAR(15),
    nivel ENUM('principiante', 'intermedio', 'avanzado') NOT NULL,
    fecha_registro DATE,
    genero ENUM('masculino', 'femenino', 'no_especificado') DEFAULT 'no_especificado',
    edad INT,
    zona VARCHAR(50) DEFAULT 'Oviedo',
    foto_perfil LONGTEXT,
    mano_dominante VARCHAR(20),
    disponibilidad VARCHAR(150),
    preferencias_pista VARCHAR(200),
    notificaciones BOOLEAN DEFAULT TRUE,
    password_hash VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pista (
    id_pista INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    superficie ENUM('tierra', 'hierba', 'dura') NOT NULL,
    interior BOOLEAN DEFAULT FALSE,
    disponible BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS temporada (
    id_temporada INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado ENUM('activa', 'finalizada') NOT NULL,
    cupo_maximo INT NOT NULL,
    dias_limite_partido INT NOT NULL,
    fase ENUM('inscripcion', 'liguilla', 'eliminatoria', 'finalizada') NOT NULL,
    club VARCHAR(100),
    nivel VARCHAR(20),
    regalo VARCHAR(150),
    premio VARCHAR(150),
    normas TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inscripcion (
    id_inscripcion INT AUTO_INCREMENT PRIMARY KEY,
    id_jugador INT NOT NULL,
    id_temporada INT NOT NULL,
    fecha_inscripcion DATE NOT NULL,
    CONSTRAINT fk_inscripcion_jugador
        FOREIGN KEY (id_jugador) REFERENCES jugador(id_jugador)
        ON DELETE CASCADE,
    CONSTRAINT fk_inscripcion_temporada
        FOREIGN KEY (id_temporada) REFERENCES temporada(id_temporada)
        ON DELETE CASCADE,
    CONSTRAINT uk_inscripcion_jugador_temporada
        UNIQUE (id_jugador, id_temporada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS partido (
    id_partido INT AUTO_INCREMENT PRIMARY KEY,
    id_jugador_local INT NOT NULL,
    id_jugador_visitante INT NOT NULL,
    id_pista INT NOT NULL,
    id_temporada INT NOT NULL,
    fecha_hora DATETIME NOT NULL,
    sets_local INT DEFAULT 0,
    sets_visitante INT DEFAULT 0,
    estado ENUM('programado', 'jugado', 'walkover') NOT NULL,
    CONSTRAINT fk_partido_jugador_local
        FOREIGN KEY (id_jugador_local) REFERENCES jugador(id_jugador),
    CONSTRAINT fk_partido_jugador_visitante
        FOREIGN KEY (id_jugador_visitante) REFERENCES jugador(id_jugador),
    CONSTRAINT fk_partido_pista
        FOREIGN KEY (id_pista) REFERENCES pista(id_pista),
    CONSTRAINT fk_partido_temporada
        FOREIGN KEY (id_temporada) REFERENCES temporada(id_temporada)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS clasificacion (
    id_clasificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_jugador INT NOT NULL,
    id_temporada INT NOT NULL,
    puntos INT DEFAULT 0,
    partidos_jugados INT DEFAULT 0,
    partidos_ganados INT DEFAULT 0,
    partidos_perdidos INT DEFAULT 0,
    CONSTRAINT fk_clasificacion_jugador
        FOREIGN KEY (id_jugador) REFERENCES jugador(id_jugador)
        ON DELETE CASCADE,
    CONSTRAINT fk_clasificacion_temporada
        FOREIGN KEY (id_temporada) REFERENCES temporada(id_temporada)
        ON DELETE CASCADE,
    CONSTRAINT uk_clasificacion_jugador_temporada
        UNIQUE (id_jugador, id_temporada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS partido_abierto (
    id_partido_abierto INT AUTO_INCREMENT PRIMARY KEY,
    id_creador INT NOT NULL,
    id_pista INT,
    id_temporada INT,
    fecha_hora DATETIME NOT NULL,
    duracion_minutos INT DEFAULT 90,
    nivel_minimo DECIMAL(3,2) DEFAULT 1.00,
    nivel_maximo DECIMAL(3,2) DEFAULT 7.00,
    tipo ENUM('competitivo', 'amistoso') DEFAULT 'competitivo',
    genero ENUM('todos', 'hombres', 'mujeres', 'mixto') DEFAULT 'todos',
    plazas_totales INT DEFAULT 4,
    plazas_ocupadas INT DEFAULT 1,
    estado ENUM('abierto', 'completo', 'jugado', 'cancelado') DEFAULT 'abierto',
    pista_nombre VARCHAR(100),
    pista_direccion VARCHAR(200),
    whatsapp_contacto VARCHAR(255),
    notas VARCHAR(255),
    fecha_creacion DATETIME,
    sets_creador INT,
    sets_rival INT,
    resultado_propuesto_por INT,
    resultado_confirmado_por INT,
    CONSTRAINT fk_partido_abierto_creador
        FOREIGN KEY (id_creador) REFERENCES jugador(id_jugador),
    CONSTRAINT fk_partido_abierto_pista
        FOREIGN KEY (id_pista) REFERENCES pista(id_pista),
    CONSTRAINT fk_partido_abierto_temporada
        FOREIGN KEY (id_temporada) REFERENCES temporada(id_temporada),
    CONSTRAINT fk_partido_abierto_resultado_propuesto
        FOREIGN KEY (resultado_propuesto_por) REFERENCES jugador(id_jugador),
    CONSTRAINT fk_partido_abierto_resultado_confirmado
        FOREIGN KEY (resultado_confirmado_por) REFERENCES jugador(id_jugador)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS partido_abierto_jugador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_partido_abierto INT NOT NULL,
    id_jugador INT NOT NULL,
    fecha_union DATETIME,
    CONSTRAINT fk_partido_abierto_jugador_partido
        FOREIGN KEY (id_partido_abierto) REFERENCES partido_abierto(id_partido_abierto)
        ON DELETE CASCADE,
    CONSTRAINT fk_partido_abierto_jugador_jugador
        FOREIGN KEY (id_jugador) REFERENCES jugador(id_jugador)
        ON DELETE CASCADE,
    CONSTRAINT uk_partido_abierto_jugador
        UNIQUE (id_partido_abierto, id_jugador)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
