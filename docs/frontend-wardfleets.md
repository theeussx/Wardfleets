# Frontend WardFleets

## Arquitetura

O painel usa os workspaces npm do monorepo, React, React Router, Vite e o cliente Axios existente. O shell persiste entre páginas autenticadas e os módulos, a pesquisa e os alertas são carregados sob demanda.

A paleta de comandos e a fundação visual foram instaladas pelo registry gratuito da Arc. O arquivo `frontend/components.json` registra o catálogo. O aplicativo fornece os itens, as rotas, a busca de registros, a tradução e o tratamento de espera. A janela usa o `dialog` nativo, compartilhado com os formulários. As tabelas existentes preservam as ações por linha e usam uma apresentação comum para ordenação e paginação em desktop e mobile.

A tipagem estrita cobre o código TypeScript da Arc. Os módulos existentes seguem em JavaScript. O script `npm run typecheck` verifica os dois workspaces com TypeScript.

## Sistema visual

| Área        | Decisão                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| Cores       | Fundo azul-marinho escuro, superfícies discretas, turquesa para seleção e ênfase e cores semânticas para status |
| Tipografia  | Geist e Geist Mono, fallback do sistema e números tabulares em métricas                                         |
| Espaçamento | Escala de 4 px, bordas de 1 px e raios de 4 a 10 px                                                             |
| Navegação   | Barra lateral de 232 px, modo recolhido de 64 px a partir de 1024 px e menu retrátil em telas menores           |
| Gráficos    | Série mensal em reais, dados consultáveis por teclado e distribuição da frota acompanhada de legenda numérica   |
| Interação   | Controles nativos ou Arc, foco visível, Escape para fechar janelas e suporte a movimento reduzido               |

Os tokens `--wf-*` ficam em `frontend/src/index.css`. A fundação Arc recebe os mesmos papéis de cor via propriedades semânticas. A interface usa tema escuro e serve as fontes variáveis Geist e Geist Mono com os arquivos da aplicação.

Os modais de formulário têm cabeçalho, área de conteúdo rolável e rodapé de ações. Os cadastros de veículos e motoristas abrem em janelas centrais no desktop e em painéis inferiores no mobile. Os botões Arc do rodapé mostram o envio em andamento, e as confirmações exibem as falhas da operação dentro da janela.

## Dados e comportamento

- O painel combina cinco leituras autenticadas. Cada seção pode aparecer assim que sua consulta termina. Uma atualização com falha preserva o resultado anterior da seção e sinaliza a desatualização.
- O filtro de 3, 6 ou 12 meses aplica-se à série histórica. Meses ausentes ficam sem ponto e aparecem como sem registro na consulta tabular. Os indicadores financeiros do mês usam o resumo existente.
- A comparação financeira usa dois meses completos consecutivos quando ambos têm valores e o mês-base permite calcular a variação percentual. A formatação de moeda é compartilhada entre painel e módulos.
- A atividade recente usa as datas registradas em pagamentos e manutenções. O filtro por registro mantém as ações do módulo de origem.
- A busca global oferece navegação, atalhos de cadastro, histórico curto em memória e busca por placa, marca, modelo ou nome. A API autentica as consultas e a paleta exibe somente os campos necessários para localizar cada registro.
- As páginas de detalhe usam os endpoints atuais de veículo, motorista e histórico de pagamentos. O backend continua responsável pelas permissões, validação e persistência.
- O cliente mantém os endpoints de sessão e a rotação de refresh token. Uma falha de conexão na verificação inicial apresenta uma opção de nova tentativa.
- O logout envia o token de acesso ao endpoint existente. A revogação evita registros duplicados também no SQLite, e emissões no mesmo segundo recebem identificadores distintos.

## Arquivos da implementação

| Área                         | Arquivos                                                                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Shell e sessão               | `frontend/index.html`, `src/main.jsx`, `src/App.jsx`, `src/pages/Login.jsx`, `src/services/api.js`                                      |
| Sistema visual e componentes | `src/index.css`, `src/components/arc/`, `src/components/ui/index.jsx`, `src/components/ui/RecordList.jsx`                               |
| Pesquisa, alertas e atalhos  | `src/components/GlobalSearch.jsx`, `src/components/OperationalAlerts.jsx`, `src/components/ui/useRecordAction.js`, `src/search.js`      |
| Painel e detalhes            | `src/pages/Dashboard.jsx`, `src/pages/Dashboard.css`, `src/pages/dashboard-data.js`, `src/pages/EntityDetails.jsx`                      |
| Módulos operacionais         | `src/pages/Veiculos.jsx`, `src/pages/Motoristas.jsx`, `src/pages/Locacoes.jsx`, `src/pages/Pagamentos.jsx`, `src/pages/Manutencoes.jsx` |
| Registry, build e testes     | `frontend/components.json`, `frontend/tsconfig.json`, `src/vite-env.d.ts`, `frontend/test/`, manifests npm e lockfile                   |

Caminhos iniciados em `src/` são relativos ao workspace `frontend`.

Os tokens de fonte também alimentam `frontend/tailwind.config.js`. A formatação de números e valores monetários é compartilhada por `src/formatters.js`.

O ajuste de sessão abrange `backend/src/config/auth.js`, `backend/src/config/tokenBlacklist.js` e `backend/test/tokenBlacklistSqlite.test.js`.

## Limites dos contratos atuais

Combustível, quilometragem percorrida por período, documentos, telemetria, permissões por organização e auditoria dependem de dados ou APIs adicionais. Os chamados de manutenção têm registro de criação e conclusão e o painel usa essas datas. A listagem atual carrega os registros do módulo e pagina no navegador.

## Validação executada

- Build de produção, lint e verificação de tipos aprovados. O monorepo passou em 17 testes, incluindo sete novos testes do frontend e um de regressão da sessão no SQLite.
- O Edge abriu os seis módulos a 320, 390, 768, 1024, 1440 e 1920 px, sem rolagem horizontal da página. O axe-core não sinalizou violações nas verificações automatizadas do dashboard a 390 e 1440 px.
- A integração usou a API do projeto com um banco SQLite temporário e dados de demonstração. Os fluxos cobriram login com retorno à rota, renovação e revogação da sessão, ordenação, Ctrl+K, detalhes, abertura de formulários por atalhos, alertas, retorno de foco e atividade recente. Respostas controladas verificaram o estado vazio do gráfico e a recuperação após erro parcial.
- O bootstrap SQLite emitiu avisos sobre instruções MySQL em `setup.sql`. A API iniciou e os fluxos passaram. A verificação de formatação do monorepo ainda aponta arquivos existentes. MySQL e serviços externos ficaram fora da validação de integração.
