# Desenvolvimento de frontend SaaS premium — WardFleets

Atue como um Senior Frontend Engineer, Product Designer e especialista em UI/UX, Design Systems e aplicações SaaS de nível empresarial.

Sua missão é projetar e implementar um frontend completo, moderno, sofisticado, minimalista, responsivo e altamente funcional para o WardFleets, uma plataforma SaaS de gestão de frotas.

O resultado deve transmitir maturidade tecnológica, organização, confiança, eficiência operacional e qualidade de engenharia.

Não desenvolva simplesmente um dashboard bonito. Desenvolva uma experiência de produto coesa, consistente, escalável e preparada para utilização profissional em produção.

## 1. Referências de design

Utilize os seguintes produtos como referências conceituais e visuais:

**Fleetio**

- Organização de informações operacionais.
- Gestão de veículos, motoristas, manutenções e despesas.
- Tabelas profissionais e filtros avançados.
- Navegação intuitiva entre módulos.

**Stripe Dashboard**

- Hierarquia visual de informações.
- Apresentação de indicadores financeiros.
- Qualidade dos gráficos e visualizações.
- Organização de informações complexas.
- Clareza nos fluxos administrativos.

**Linear**

- Principal referência estética do projeto.
- Dark mode sofisticado e minimalista.
- Tipografia profissional.
- Espaçamentos precisos.
- Navegação compacta.
- Microinterações discretas.
- Bordas sutis e superfícies bem definidas.
- Excelente densidade de informações.

**Datadog**

- Monitoramento operacional.
- Visualização de métricas.
- Alertas e eventos.
- Indicadores de saúde operacional.
- Gráficos interativos.
- Organização de informações em tempo real.

Não copie diretamente nenhuma dessas plataformas. Extraia seus melhores princípios e desenvolva uma identidade visual original para o WardFleets.

## 2. Inspeção inicial do projeto

Antes de implementar qualquer alteração:

- Analise integralmente a estrutura existente do projeto.
- Leia o AGENTS.md, README e demais documentos relevantes, caso existam.
- Identifique as tecnologias, componentes, rotas e funcionalidades existentes.
- Analise os contratos da API e as regras de negócio.
- Identifique inconsistências visuais e componentes reutilizáveis.
- Preserve as funcionalidades já implementadas.
- Não substitua tecnologias existentes sem justificativa técnica.
- Não altere regras de negócio, autenticação ou autorização apenas para facilitar a implementação visual.

Caso o frontend ainda não exista, desenvolva uma arquitetura moderna, modular e sustentável.

## 3. Direção artística

A interface deve seguir uma estética:

- Dark-first.
- Enterprise SaaS.
- Premium.
- Minimalista.
- Moderna.
- Geométrica.
- Funcional.
- Discreta.
- Orientada a dados.
- Visualmente consistente.

O sistema deve parecer um produto desenvolvido por uma equipe experiente de engenharia e design, e não um template genérico ou protótipo produzido por inteligência artificial.

Priorize a qualidade do conteúdo e a organização das informações acima de elementos decorativos.

## 4. Sistema de cores

Utilize a seguinte paleta como ponto de partida:

| Token                 | Cor     |
| --------------------- | ------- |
| Background principal  | #090D13 |
| Background da sidebar | #0C111A |
| Superfícies           | #111823 |
| Superfícies elevadas  | #161F2C |
| Hover                 | #192331 |
| Bordas                | #232C39 |
| Cor primária          | #26C6B0 |
| Primária hover        | #20B5A1 |
| Texto principal       | #F1F5F9 |
| Texto secundário      | #94A3B8 |
| Texto auxiliar        | #64748B |
| Sucesso               | #22C55E |
| Alerta                | #F4B942 |
| Erro                  | #EF4444 |
| Informação            | #60A5FA |

Centralize as cores em design tokens semânticos.

Não espalhe valores hexadecimais diretamente pelos componentes.

Utilize o turquesa estrategicamente em ações primárias, elementos selecionados, indicadores relevantes e identidade visual.

Evite utilizar a cor primária excessivamente.

Garanta contraste adequado e legibilidade conforme WCAG 2.2 AA.

## 5. Tipografia profissional

Utilize uma combinação tipográfica moderna e sofisticada.

Preferências:

- **Geist Sans:** fonte principal da interface.
- **Geist Mono:** identificadores, placas, códigos e informações técnicas.
- **Inter:** alternativa à fonte principal.

Utilize apenas uma família principal e uma família monoespaçada complementar.

Hierarquia sugerida:

- Título principal da página: 24–28px, peso 600.
- Títulos de seções: 16–18px, peso 600.
- Títulos de componentes: 14px, peso 500 ou 600.
- Texto padrão: 13–14px.
- Textos auxiliares: 12px.
- Indicadores numéricos: 28–32px, peso 600.

Utilize números tabulares para valores financeiros, métricas e tabelas.

Evite títulos exageradamente grandes, fontes decorativas, excesso de negrito e textos com espaçamento artificial.

A tipografia deve transmitir precisão e profissionalismo.

## 6. Design System

Crie ou consolide um Design System centralizado, reutilizável e documentado.

Defina padrões para:

- Cores.
- Tipografia.
- Espaçamentos.
- Bordas.
- Elevação.
- Estados interativos.
- Iconografia.
- Layouts.
- Breakpoints.
- Animações.
- Componentes.

Utilize uma escala de espaçamento baseada em múltiplos de 4px.

Prefira bordas arredondadas discretas, geralmente entre 6px e 10px.

Sombras devem ser sutis e utilizadas apenas quando necessárias para comunicar profundidade.

Implemente componentes consistentes para botões, inputs, selects, tabelas, dropdowns, tooltips, badges, tabs, modais, drawers, popovers, breadcrumbs, notificações e estados de carregamento.

Evite componentes duplicados com pequenas diferenças visuais.

## 7. Estrutura geral da aplicação

Implemente um App Shell consistente em todas as páginas.

### Sidebar

Crie uma sidebar lateral inspirada no Linear.

Características:

- Largura aproximada de 224–248px.
- Possibilidade de recolhimento para aproximadamente 64px.
- Logotipo WardFleets.
- Seletor de organização, quando aplicável.
- Navegação agrupada por contexto.
- Ícones discretos.
- Indicador sutil da rota ativa.
- Tooltips no modo recolhido.
- Área inferior para configurações e perfil.

Agrupe os módulos conforme as funcionalidades reais do sistema:

**Visão geral**

- Dashboard.
- Monitoramento.

**Operações**

- Veículos.
- Motoristas.
- Viagens.
- Abastecimentos.
- Manutenções.
- Ordens de serviço.
- Inspeções.

**Gestão**

- Despesas.
- Documentos.
- Relatórios.
- Alertas.

**Administração**

- Equipe.
- Permissões.
- Configurações.
- Auditoria.

Adapte essa estrutura ao escopo existente. Não apresente funcionalidades inexistentes como se estivessem operacionais.

### Header

Crie um cabeçalho compacto, com aproximadamente 56px de altura, contendo:

- Breadcrumbs.
- Contexto da página atual.
- Pesquisa global.
- Command Palette.
- Notificações.
- Ações contextuais.
- Menu de usuário, quando apropriado.

Evite cabeçalhos grandes e espaços desperdiçados.

### Área principal

A área de conteúdo deve:

- Aproveitar adequadamente o espaço horizontal.
- Possuir margens consistentes.
- Apresentar hierarquia visual clara.
- Adaptar-se a diferentes resoluções.
- Evitar containers aninhados desnecessariamente.
- Permitir visualização eficiente de grandes volumes de dados.

## 8. Dashboard principal

Desenvolva um dashboard operacional inspirado na organização do Stripe e na capacidade analítica do Datadog.

O dashboard deve apresentar, quando os dados estiverem disponíveis:

- Total de veículos.
- Veículos ativos.
- Veículos indisponíveis.
- Veículos em manutenção.
- Disponibilidade da frota.
- Custos operacionais.
- Consumo de combustível.
- Custo por quilômetro.
- Manutenções pendentes.
- Documentos próximos do vencimento.
- Alertas críticos.

Os indicadores devem possuir contexto, comparação temporal e tendências quando aplicáveis.

Estruture a página com:

- Cabeçalho compacto com filtros temporais.
- Indicadores operacionais prioritários.
- Gráficos de desempenho e custos.
- Distribuição dos estados da frota.
- Próximas manutenções.
- Alertas operacionais.
- Atividades recentes.

Não transforme cada informação em um card independente.

Utilize agrupamentos naturais, divisores sutis, tabelas e superfícies compartilhadas para reduzir poluição visual.

## 9. Gráficos e visualização de dados

Implemente gráficos profissionais, minimalistas e funcionalmente relevantes.

Priorize:

- Gráficos de linha.
- Séries temporais.
- Gráficos de barras.
- Sparklines.
- Distribuições.
- Indicadores de progresso.
- Comparações entre períodos.

Os gráficos devem possuir:

- Tooltips informativos.
- Legendas discretas.
- Unidades de medida explícitas.
- Eixos legíveis.
- Cores semânticas.
- Linhas de grade sutis.
- Estados vazios.
- Estados de carregamento.
- Responsividade.
- Alternativas acessíveis para leitura dos dados.

Evite gráficos 3D, efeitos neon, gradientes exagerados e animações decorativas.

Utilize gráficos para comunicar informações, não apenas para preencher espaço.

## 10. Tabelas profissionais

As tabelas são componentes fundamentais do sistema e devem receber atenção especial.

Implemente, conforme necessário:

- Ordenação por colunas.
- Pesquisa.
- Filtros avançados.
- Paginação.
- Seleção individual e múltipla.
- Ações em massa.
- Controle de visibilidade de colunas.
- Cabeçalhos fixos.
- Exportação.
- Densidade configurável.
- Estados vazios.
- Menus contextuais.
- Persistência de preferências.
- Virtualização quando o volume de dados justificar.

Utilize linhas compactas, divisores sutis e alinhamento consistente.

Evite bordas pesadas em todas as células.

Valores numéricos devem ser alinhados adequadamente.

Estados operacionais devem utilizar badges discretas, sem excesso de cores saturadas.

## 11. Páginas de detalhes

As páginas de veículos, motoristas, manutenções e demais entidades devem apresentar uma estrutura padronizada.

Inclua, conforme o contexto:

- Identificação da entidade.
- Status operacional.
- Ações principais.
- Informações resumidas.
- Navegação por abas.
- Histórico de atividades.
- Documentos relacionados.
- Métricas relevantes.
- Registros de auditoria.

Utilize drawers laterais para visualizações rápidas e páginas dedicadas para informações complexas.

Evite abrir modais para operações que exigem grande quantidade de informações.

## 12. Pesquisa global e Command Palette

Implemente uma Command Palette inspirada no Linear, acessível por Ctrl+K ou Cmd+K.

Ela deve permitir, conforme as permissões do usuário:

- Navegar entre páginas.
- Pesquisar veículos.
- Pesquisar motoristas.
- Localizar registros.
- Executar ações rápidas.
- Acessar configurações.
- Consultar comandos recentes.

Implemente navegação por teclado, agrupamento de resultados, feedback de carregamento e tratamento de resultados vazios.

Não exponha informações que o usuário não tenha autorização para acessar.

## 13. Microinterações e animações

Utilize animações discretas, naturais e funcionais.

Diretrizes:

- Transições geralmente entre 100ms e 200ms.
- Hover sutil.
- Feedback visual imediato.
- Abertura fluida de menus.
- Transições suaves em drawers.
- Skeletons durante carregamentos.
- Indicadores claros de foco.
- Respeito à preferência prefers-reduced-motion.

Evite animações de entrada em todos os componentes, efeitos elásticos exagerados, movimentos constantes e elementos que prejudiquem a produtividade.

## 14. Iconografia

Utilize uma biblioteca consistente, preferencialmente Lucide Icons.

Características:

- Ícones lineares.
- Espessura consistente.
- Tamanhos entre 16px e 20px na interface padrão.
- Alinhamento correto com os textos.
- Significados reconhecíveis.

Não utilize emojis como ícones funcionais.

Não misture diferentes bibliotecas de ícones sem necessidade.

## 15. Responsividade

O sistema deve ser desktop-first, considerando sua natureza operacional, mas funcionar corretamente em dispositivos móveis.

Adapte a interface para:

- Monitores ultrawide.
- Desktops.
- Notebooks.
- Tablets.
- Smartphones.

No mobile:

- Transforme a sidebar em navegação retrátil.
- Priorize informações essenciais.
- Adapte tabelas sem ocultar dados importantes arbitrariamente.
- Garanta áreas de toque adequadas.
- Preserve os fluxos operacionais.
- Evite overflow horizontal na página.

Não considere responsividade apenas como empilhar cards verticalmente.

## 16. Estados da interface

Todos os componentes e páginas devem possuir tratamento adequado para:

- Loading.
- Empty state.
- Error state.
- Success state.
- Dados desatualizados.
- Falha de conexão.
- Ausência de permissões.
- Sessão expirada.
- Dados parcialmente disponíveis.

As mensagens devem ser claras, objetivas e úteis.

Não utilize valores fictícios para esconder falhas de integração.

Diferencie explicitamente dados indisponíveis de valores iguais a zero.

## 17. Stack tecnológica

Priorize a stack existente no projeto.

Caso seja necessário iniciar o frontend do zero, considere:

- React.
- TypeScript em modo strict.
- Vite.
- Tailwind CSS.
- Radix UI ou shadcn/ui como base de componentes.
- Lucide React.
- TanStack Query.
- TanStack Table.
- React Hook Form.
- Zod.
- Recharts.
- Vitest.
- Playwright.

Personalize completamente os componentes utilizados para evitar a aparência padrão de bibliotecas de interface.

Não adicione dependências redundantes ou complexidade arquitetural sem necessidade.

## 18. Arquitetura e qualidade de engenharia

Garanta:

- Componentes reutilizáveis.
- Separação entre apresentação e regras de negócio.
- Organização modular por domínio.
- Tipagem rigorosa.
- Contratos de API bem definidos.
- Gerenciamento consistente de estado.
- Tratamento centralizado de erros.
- Cache e invalidação adequados.
- Code splitting por rota.
- Lazy loading quando pertinente.
- Performance em grandes volumes de dados.
- Acessibilidade.
- Testabilidade.
- Internacionalização, quando aplicável.

Não utilize dados mockados em produção.

Caso a API ainda não esteja disponível, isole os mocks em uma camada explícita de desenvolvimento.

Preserve os mecanismos existentes de autenticação, autorização e isolamento entre organizações.

Nunca trate a ocultação de componentes no frontend como substituto da autorização no backend.

## 19. Restrições visuais obrigatórias

Não utilize:

- Gradientes exagerados.
- Glassmorphism excessivo.
- Efeitos neon.
- Sombras pesadas.
- Cards gigantes.
- Bordas excessivamente arredondadas.
- Botões desproporcionalmente grandes.
- Emojis decorativos.
- Ilustrações genéricas.
- Excesso de badges.
- Textos promocionais dentro do painel operacional.
- Espaços vazios sem finalidade.
- Ícones decorativos em todos os títulos.
- Componentes visualmente inconsistentes.
- Aparência genérica de template administrativo.
- Excesso de containers e cards aninhados.
- Elementos interativos sem funcionalidade.

O minimalismo deve ser funcional, e não resultado da ausência de informações.

## 20. Validação e critérios de aceitação

Após a implementação:

1. Execute o build do projeto.
2. Execute a verificação de tipos.
3. Execute o lint.
4. Execute os testes existentes.
5. Desenvolva testes para os novos fluxos relevantes.
6. Valide as principais páginas em diferentes resoluções.
7. Revise contraste, acessibilidade e navegação por teclado.
8. Verifique a consistência entre todos os módulos.
9. Identifique e corrija problemas de overflow.
10. Valide os estados de carregamento, erro e ausência de dados.
11. Verifique a integração com as APIs existentes.
12. Revise possíveis regressões funcionais.
13. Documente as decisões arquiteturais e visuais.

Não considere a implementação concluída apenas porque a interface compila ou parece visualmente agradável.

## 21. Entrega final

Entregue:

- Frontend implementado e funcional.
- Design System centralizado.
- Componentes reutilizáveis.
- Layout responsivo.
- Integração com as funcionalidades existentes.
- Documentação das decisões de design.
- Relatório de arquivos criados e modificados.
- Resultados reais das validações executadas.
- Lista de limitações ou pendências efetivamente identificadas.

Não entregue apenas sugestões, wireframes, exemplos isolados ou um plano de implementação.

Execute efetivamente o desenvolvimento no projeto.

O resultado final deve possuir a maturidade visual do Linear, a clareza analítica do Stripe, a eficiência operacional do Fleetio e a capacidade informacional do Datadog, preservando a identidade original do WardFleets.

Priorize qualidade sobre quantidade, consistência sobre decoração e usabilidade sobre efeitos visuais.
