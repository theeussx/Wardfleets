CREATE TABLE `locacoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`id_motorista` int NOT NULL,
	`id_veiculo` int NOT NULL,
	`tipo_plano` enum('semanal','mensal') NOT NULL,
	`data_inicio` date NOT NULL,
	`proximo_vencimento` date NOT NULL,
	`status` enum('ativo','finalizado','inadimplente') DEFAULT 'ativo',
	`data_criacao` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `locacoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `manutencoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`id_veiculo` int NOT NULL,
	`descricao_problema` text NOT NULL,
	`custo_estimado` decimal(10,2),
	`status` enum('pendente','em_andamento','concluido','cancelado') DEFAULT 'pendente',
	`data_criacao` datetime DEFAULT CURRENT_TIMESTAMP,
	`data_abertura` datetime DEFAULT CURRENT_TIMESTAMP,
	`data_conclusao` datetime,
	CONSTRAINT `manutencoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `motoristas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`whatsapp` varchar(20) NOT NULL,
	`cpf` varchar(14) NOT NULL,
	`cnh` varchar(20),
	`endereco` text,
	`data_cadastro` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `motoristas_id` PRIMARY KEY(`id`),
	CONSTRAINT `motoristas_cpf_unique` UNIQUE(`cpf`)
);
--> statement-breakpoint
CREATE TABLE `pagamentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`id_locacao` int NOT NULL,
	`mp_preference_id` varchar(255),
	`mp_payment_id` varchar(255),
	`valor` decimal(10,2) NOT NULL,
	`status` enum('pendente','aprovado','rejeitado','expirado') DEFAULT 'pendente',
	`metodo_pagamento` varchar(100),
	`data_pagamento` datetime,
	`data_criacao` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `pagamentos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `veiculos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`marca` varchar(100) NOT NULL,
	`modelo` varchar(100) NOT NULL,
	`placa` varchar(10) NOT NULL,
	`ano` int NOT NULL,
	`cor` varchar(50),
	`quilometragem` int DEFAULT 0,
	`status` enum('disponivel','alugado','manutencao','reservado') DEFAULT 'disponivel',
	`valor_semanal` decimal(10,2) NOT NULL,
	`valor_mensal` decimal(10,2) NOT NULL,
	`data_cadastro` datetime DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `veiculos_id` PRIMARY KEY(`id`),
	CONSTRAINT `veiculos_placa_unique` UNIQUE(`placa`)
);
--> statement-breakpoint
ALTER TABLE `locacoes` ADD CONSTRAINT `locacoes_id_motorista_motoristas_id_fk` FOREIGN KEY (`id_motorista`) REFERENCES `motoristas`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `locacoes` ADD CONSTRAINT `locacoes_id_veiculo_veiculos_id_fk` FOREIGN KEY (`id_veiculo`) REFERENCES `veiculos`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `manutencoes` ADD CONSTRAINT `manutencoes_id_veiculo_veiculos_id_fk` FOREIGN KEY (`id_veiculo`) REFERENCES `veiculos`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pagamentos` ADD CONSTRAINT `pagamentos_id_locacao_locacoes_id_fk` FOREIGN KEY (`id_locacao`) REFERENCES `locacoes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_locacoes_status_vencimento` ON `locacoes` (`status`,`proximo_vencimento`);--> statement-breakpoint
CREATE INDEX `idx_locacoes_motorista_status` ON `locacoes` (`id_motorista`,`status`);--> statement-breakpoint
CREATE INDEX `idx_locacoes_veiculo_status` ON `locacoes` (`id_veiculo`,`status`);--> statement-breakpoint
CREATE INDEX `idx_manutencoes_status_criacao` ON `manutencoes` (`status`,`data_criacao`);--> statement-breakpoint
CREATE INDEX `idx_manutencoes_veiculo_status` ON `manutencoes` (`id_veiculo`,`status`);--> statement-breakpoint
CREATE INDEX `idx_motoristas_whatsapp` ON `motoristas` (`whatsapp`);--> statement-breakpoint
CREATE INDEX `idx_pagamentos_status_criacao` ON `pagamentos` (`status`,`data_criacao`);--> statement-breakpoint
CREATE INDEX `idx_pagamentos_mp_payment_id` ON `pagamentos` (`mp_payment_id`);--> statement-breakpoint
CREATE INDEX `idx_pagamentos_mp_preference_id` ON `pagamentos` (`mp_preference_id`);--> statement-breakpoint
CREATE INDEX `idx_veiculos_status` ON `veiculos` (`status`);