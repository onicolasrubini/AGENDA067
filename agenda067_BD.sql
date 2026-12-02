-- Agenda067 - banco de dados inicial
-- MySQL 8+
-- Este script cria a estrutura e categorias iniciais.

CREATE DATABASE IF NOT EXISTS agenda067
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agenda067;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  senha VARCHAR(255) NOT NULL,
  perfil ENUM('organizador', 'curador', 'admin') NOT NULL DEFAULT 'organizador',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  KEY idx_usuarios_perfil_ativo (perfil, ativo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorias_nome (nome)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS eventos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  organizador_id INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  nome VARCHAR(200) NOT NULL,
  descricao TEXT NOT NULL,
  data_inicio DATETIME NOT NULL,
  data_termino DATETIME NOT NULL,
  local VARCHAR(200) NOT NULL,
  endereco VARCHAR(300) NOT NULL,
  tipo_ingresso ENUM('gratuito', 'pago') NOT NULL,
  valor DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  status ENUM('pendente', 'aprovado', 'rejeitado') NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_eventos_status_criado (status, criado_em),
  KEY idx_eventos_organizador_criado (organizador_id, criado_em),
  KEY idx_eventos_categoria (categoria_id),
  KEY idx_eventos_inicio (data_inicio),
  CONSTRAINT fk_eventos_organizador FOREIGN KEY (organizador_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_eventos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_eventos_periodo CHECK (data_termino > data_inicio),
  CONSTRAINT chk_eventos_valor CHECK (valor >= 0),
  CONSTRAINT chk_eventos_ingresso_valor CHECK (
    (tipo_ingresso = 'gratuito' AND valor = 0)
    OR (tipo_ingresso = 'pago' AND valor > 0)
  )
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS imagens_eventos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  evento_id INT UNSIGNED NOT NULL,
  url VARCHAR(2048) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_imagens_evento (evento_id),
  CONSTRAINT fk_imagens_evento FOREIGN KEY (evento_id) REFERENCES eventos(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS avaliacoes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  evento_id INT UNSIGNED NOT NULL,
  curador_id INT UNSIGNED NOT NULL,
  decisao ENUM('aprovado', 'rejeitado') NOT NULL,
  justificativa TEXT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_avaliacoes_evento (evento_id),
  KEY idx_avaliacoes_curador (curador_id),
  CONSTRAINT fk_avaliacoes_evento FOREIGN KEY (evento_id) REFERENCES eventos(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_avaliacoes_curador FOREIGN KEY (curador_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_avaliacoes_justificativa CHECK (
    decisao <> 'rejeitado' OR justificativa IS NOT NULL
  )
) ENGINE=InnoDB;

INSERT IGNORE INTO categorias (nome) VALUES
  ('Música'), ('Teatro'), ('Dança'), ('Exposição'), ('Festival'),
  ('Gastronomia'), ('Esporte'), ('Cinema'), ('Cultura'), ('Outros');

-- Configure DB_NAME=agenda067 no backend/.env.
-- Execute backend/criarAdmin.js para criar o administrador inicial.
