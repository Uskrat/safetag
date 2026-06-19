-- =========================================================
-- Esquema MVP - Sistema de Información Médica (MySQL 8+)
-- =========================================================
-- Los IDs son CHAR(36) (UUID en formato texto), generados desde
-- la aplicación (Node) con la librería `uuid`, no con funciones de MySQL.

SET NAMES utf8mb4;

CREATE TABLE rol (
    id          CHAR(36) PRIMARY KEY,
    nombre      VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    estado      BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE usuario (
    id                  CHAR(36) PRIMARY KEY,
    usuario             VARCHAR(50) NOT NULL UNIQUE,
    correo              VARCHAR(120) NOT NULL UNIQUE,
    clave               VARCHAR(255) NOT NULL,
    id_rol              CHAR(36) NOT NULL,
    estado              BOOLEAN DEFAULT TRUE,
    fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_rol) REFERENCES rol(id)
) ENGINE=InnoDB;

CREATE TABLE persona (
    id                  CHAR(36) PRIMARY KEY,
    id_usuario          CHAR(36) NULL,
    nombres             VARCHAR(100) NOT NULL,
    ape_paterno         VARCHAR(100),
    ape_materno         VARCHAR(100),
    fecha_nacimiento    DATE,
    sexo                VARCHAR(20),
    tipo_sangre         VARCHAR(10),
    nacionalidad        VARCHAR(60),
    tipo_documento      VARCHAR(30),
    nro_documento       VARCHAR(30) NOT NULL UNIQUE,
    foto_url            TEXT,
    qr_token            VARCHAR(120) UNIQUE,
    estado              BOOLEAN DEFAULT TRUE,
    fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id)
) ENGINE=InnoDB;

CREATE TABLE contacto_emergencia (
    id                   CHAR(36) PRIMARY KEY,
    id_persona           CHAR(36) NOT NULL,
    nombre_completo      VARCHAR(150) NOT NULL,
    relacion             VARCHAR(60),
    telefono_principal   VARCHAR(30),
    telefono_alternativo VARCHAR(30),
    correo               VARCHAR(120),
    estado               BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE condicion_medica (
    id                CHAR(36) PRIMARY KEY,
    id_persona        CHAR(36) NOT NULL,
    nombre            VARCHAR(150) NOT NULL,
    cie10_codigo      VARCHAR(10),
    descripcion       TEXT,
    fecha_diagnostico DATE,
    es_critica        BOOLEAN DEFAULT FALSE,
    estado            BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tipo_alergia (
    id          CHAR(36) PRIMARY KEY,
    nombre      VARCHAR(80) NOT NULL,
    descripcion TEXT
) ENGINE=InnoDB;

CREATE TABLE alergias (
    id              CHAR(36) PRIMARY KEY,
    id_persona      CHAR(36) NOT NULL,
    agente          VARCHAR(150) NOT NULL,
    id_tipo_alergia CHAR(36) NULL,
    reaccion        TEXT,
    severidad       VARCHAR(30),
    fecha_deteccion DATE,
    estado          BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE,
    FOREIGN KEY (id_tipo_alergia) REFERENCES tipo_alergia(id)
) ENGINE=InnoDB;

CREATE TABLE medicamentos (
    id                  CHAR(36) PRIMARY KEY,
    id_persona          CHAR(36) NOT NULL,
    nombre_comercial    VARCHAR(150),
    nombre_generico     VARCHAR(150) NOT NULL,
    dosis               VARCHAR(60),
    frecuencia          VARCHAR(60),
    via_administracion  VARCHAR(60),
    fecha_inicio        DATE,
    fecha_fin           DATE,
    es_critico          BOOLEAN DEFAULT FALSE,
    estado              BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE vacuna (
    id               CHAR(36) PRIMARY KEY,
    id_persona       CHAR(36) NOT NULL,
    nombre           VARCHAR(150) NOT NULL,
    fabricante       VARCHAR(100),
    lote             VARCHAR(60),
    fecha_aplicacion DATE,
    lugar            VARCHAR(120),
    proxima_dosis    DATE,
    estado           BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cirugias (
    id          CHAR(36) PRIMARY KEY,
    id_persona  CHAR(36) NOT NULL,
    descripcion VARCHAR(200) NOT NULL,
    fecha       DATE,
    hospital    VARCHAR(150),
    notas       TEXT,
    estado      BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE documento_medico (
    id              CHAR(36) PRIMARY KEY,
    id_persona      CHAR(36) NOT NULL,
    tipo            VARCHAR(60),
    titulo          VARCHAR(150),
    description     TEXT,
    archivo_url     TEXT,
    fecha_documento DATE,
    estado          BOOLEAN DEFAULT TRUE,
    fecha_creacion  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE acceso_informacion (
    id            CHAR(36) PRIMARY KEY,
    id_persona    CHAR(36) NOT NULL,
    id_usuario    CHAR(36) NULL,
    ip_origen     VARCHAR(60),
    user_agent    TEXT,
    ubicacion_gps VARCHAR(100),
    fecha_acceso  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_persona) REFERENCES persona(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id)
) ENGINE=InnoDB;

-- Seed básico de roles (IDs fijos para poder referenciarlos en seedDemo.js)
INSERT INTO rol (id, nombre, descripcion) VALUES
 ('11111111-1111-1111-1111-111111111111', 'admin', 'Administrador del sistema'),
 ('22222222-2222-2222-2222-222222222222', 'medico', 'Personal médico autorizado a consultar fichas');
