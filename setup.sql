
-- Schema de referência do sistema.
-- MySQL (principal): o schema é gerenciado pelo Drizzle ORM em
--   backend/src/infrastructure/database/schema.ts
--   (npm run db:generate e npm run db:migrate).
-- SQLite (opcional, DB_CLIENT=sqlite): o backend adapta e executa este arquivo
--   automaticamente. O `npm run db:lint` confere este arquivo x schema.ts.

-- Tabela de Motoristas
CREATE TABLE IF NOT EXISTS motoristas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    whatsapp VARCHAR(20) NOT NULL,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    cnh VARCHAR(20),
    endereco TEXT,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Veículos
CREATE TABLE IF NOT EXISTS veiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(100) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    placa VARCHAR(10) UNIQUE NOT NULL,
    ano INT NOT NULL,
    cor VARCHAR(50),
    quilometragem INT DEFAULT 0,
    status ENUM('disponivel', 'alugado', 'manutencao', 'reservado') DEFAULT 'disponivel',
    valor_semanal DECIMAL(10, 2) NOT NULL,
    valor_mensal DECIMAL(10, 2) NOT NULL,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Locações
CREATE TABLE IF NOT EXISTS locacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_motorista INT NOT NULL,
    id_veiculo INT NOT NULL,
    tipo_plano ENUM('semanal', 'mensal') NOT NULL,
    data_inicio DATE NOT NULL,
    proximo_vencimento DATE NOT NULL,
    status ENUM('ativo', 'finalizado', 'inadimplente') DEFAULT 'ativo',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_motorista) REFERENCES motoristas(id) ON DELETE RESTRICT,
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Pagamentos
CREATE TABLE IF NOT EXISTS pagamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_locacao INT NOT NULL,
    mp_preference_id VARCHAR(255),
    mp_payment_id VARCHAR(255),
    valor DECIMAL(10, 2) NOT NULL,
    status ENUM('pendente', 'aprovado', 'rejeitado', 'expirado') DEFAULT 'pendente',
    metodo_pagamento VARCHAR(100),
    data_pagamento DATETIME,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_locacao) REFERENCES locacoes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Manutenções
CREATE TABLE IF NOT EXISTS manutencoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_veiculo INT NOT NULL,
    descricao_problema TEXT NOT NULL,
    custo_estimado DECIMAL(10, 2),
    status ENUM('pendente', 'em_andamento', 'concluido', 'cancelado') DEFAULT 'pendente',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_abertura DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_conclusao DATETIME,
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Blacklist de Tokens (persistente, survive restart)
CREATE TABLE IF NOT EXISTS token_blacklist (
    token_hash CHAR(64) PRIMARY KEY,
    expires_at BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @token_blacklist_index_exists = (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'token_blacklist'
      AND index_name = 'idx_token_blacklist_expires'
);
SET @token_blacklist_index_sql = IF(
    @token_blacklist_index_exists = 0,
    'CREATE INDEX idx_token_blacklist_expires ON token_blacklist (expires_at)',
    'SELECT 1'
);
PREPARE token_blacklist_index_stmt FROM @token_blacklist_index_sql;
EXECUTE token_blacklist_index_stmt;
DEALLOCATE PREPARE token_blacklist_index_stmt;