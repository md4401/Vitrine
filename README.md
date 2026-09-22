# Vitrine — núcleo de produção para sites de comércios

O Vitrine pesquisa e qualifica pequenos comércios, organiza contatos para revisão humana, cria projetos de site persistentes e publica previews compartilháveis. A fundação usa Next.js, TypeScript, Zod e PostgreSQL/Supabase. Não existe fallback silencioso em `localStorage`: quando o banco não está configurado, a interface informa isso e não simula uma gravação.

## O que já funciona

- cadastro, edição, listagem e exclusão de negócios;
- vários projetos vinculados ao mesmo negócio;
- abrir, editar, salvar, duplicar, arquivar e excluir projetos;
- sete templates responsivos: beleza, serviços, comércio local, restaurante, clínica, academia e oficina;
- preview público por slug único em `/p/<slug>`, sem login e com `noindex`;
- logo, imagem principal e galeria no Supabase Storage;
- mapa OpenStreetMap por coordenadas ou link real para o Google Maps;
- menu mobile, preview desktop/mobile, estados de carregamento, erro e tela vazia;
- metadados de fonte, confiança, data de observação e verificação por campo;
- avaliações públicas exibidas somente quando nota e quantidade estão verificadas;
- conteúdos e imagens não confirmados marcados como demonstração visual;
- histórico automático de versões e restauração de projetos;
- QA do projeto antes de publicação;
- trilha de alterações de negócios, projetos e fila de contatos;
- autenticação administrativa com Supabase Auth e lista permitida de e-mails;
- Central de Prospecção com Google Places, cadastro manual e importação CSV;
- filtros, pontuação explicável, exportação CSV e detecção de possíveis duplicatas;
- auditoria técnica segura do site existente, com revisão antes de aplicar evidências;
- fila de contatos manuais com mensagem revisável, permissão e “não contatar”;
- contratos Zod, fila, tentativas, heartbeat e recuperação para futuros agentes;
- limite de uso no banco para buscas pagas e uploads;
- endpoint de diagnóstico da instalação;
- testes automatizados para domínio, transformações, QA, auditoria web, slugs e preview.

O sistema **não envia mensagens automaticamente**. WhatsApp, e-mail e Instagram permanecem em modo manual, com revisão e registro de permissão.

## Arquitetura

```text
src/
  app/
    api/                    endpoints internos validados
    login/                  acesso administrativo
    p/[slug]/               preview público sem login
    prospeccao/             pesquisa, triagem e fila manual
  components/
    admin/                  editor e biblioteca de projetos
    auth/                   login e logout
    preview/                renderizador compartilhado dos templates
    prospecting/            Central de Prospecção
  domain/                   schemas Zod e contratos
  integrations/             provedores externos server-only
  persistence/              repositórios e clientes Supabase
  services/                 casos de uso, QA, auditoria e orchestrator
  tests/                    testes automatizados
supabase/migrations/        evolução versionada do PostgreSQL
```

Dependências principais:

```text
Interface → API → Serviços → Repositórios → Supabase
                    ↓
              Schemas Zod
```

As chaves administrativas e do Google nunca usam o prefixo `NEXT_PUBLIC_`. A service role só é importada por módulos `server-only`.

## Requisitos

- Node.js 20 ou superior;
- projeto Supabase;
- usuário criado em **Authentication > Users** no Supabase;
- Google Places API (New) opcional, necessária apenas para pesquisa externa.

## Instalação

```bash
npm install
```

Copie `.env.example` para `.env.local` e preencha:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-service-role

NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua-chave-publicavel
VITRINE_ADMIN_EMAILS=voce@exemplo.com
VITRINE_REQUIRE_AUTH=false

GOOGLE_PLACES_API_KEY=sua-chave-server-side
```

`VITRINE_ADMIN_EMAILS` aceita vários e-mails separados por vírgula. Em produção, autenticação é obrigatória independentemente de `VITRINE_REQUIRE_AUTH`; essa variável serve para testar o bloqueio também em desenvolvimento.

Nunca publique `.env.local`. Restrinja a chave do Google à Places API e ao ambiente do servidor.

## Banco e migrations

Execute, nesta ordem, no SQL Editor do Supabase:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_production_foundation.sql`
3. `supabase/migrations/003_prospecting_hub.sql`
4. `supabase/migrations/004_audits_and_versions.sql`
5. `supabase/migrations/005_agent_worker_queue.sql`
6. `supabase/migrations/006_rate_limits.sql`

Resumo:

| Migration | Entrega |
| --- | --- |
| 001 | `businesses`, `site_projects`, `agent_runs` e enums iniciais |
| 002 | modelo completo do negócio, proveniência, slugs, fila base e bucket `business-media` |
| 003 | `outreach_queue`, consentimento e bloqueios contra duplicidade/não contatar |
| 004 | `website_audits`, `project_versions`, `audit_events` e versionamento automático |
| 005 | reserva atômica de jobs, tentativas, heartbeat e recuperação de workers |
| 006 | limite de uso atômico no PostgreSQL |

Todas as tabelas internas usam RLS sem políticas anônimas de escrita. O navegador não recebe service keys. As operações internas passam por rotas autenticadas e o preview público é lido no servidor pelo slug.

Depois das migrations, entre no sistema e abra:

```text
GET /api/system/readiness
```

O diagnóstico confirma variáveis, tabelas, colunas e o bucket de imagens sem revelar segredos. Google Places aparece como opcional.

## Como rodar

```bash
npm run dev
```

- Editor: `http://localhost:3000`
- Prospecção: `http://localhost:3000/prospeccao`
- Login: `http://localhost:3000/login`

Em desenvolvimento, se nenhuma variável de Auth estiver presente e `VITRINE_REQUIRE_AUTH=false`, a interface pode ser inspecionada localmente. Em produção, uma configuração de autenticação incompleta bloqueia a área administrativa.

## Modelo de negócio e evidências

O registro cobre identificação, categorias, endereço, coordenadas, telefone, WhatsApp, e-mail, redes sociais, site, Google Maps, nota, avaliações, logo, imagem principal, fotos, serviços, horários, descrições, estado do site, pontuação, etapa do lead, origem e datas.

O valor fica em coluna própria e sua evidência em `field_metadata`:

```json
{
  "phone": {
    "source": "google_places",
    "confidence": 1,
    "verified": true,
    "observedAt": "2026-09-22T12:00:00.000Z"
  },
  "shortDescription": {
    "source": "ai_generated",
    "confidence": 0.75,
    "verified": false
  }
}
```

Dados importados de arquivo começam não verificados. Conteúdo editorial de template também exige aprovação. Nota e quantidade de avaliações só são renderizadas quando ambas possuem `verified: true`; depoimentos fictícios nunca são criados.

## Fluxo do editor

1. Abra **Projetos** e crie um negócio/projeto.
2. Preencha dados reais e marque o que foi confirmado.
3. Escolha template, estilo e cor.
4. Envie logo, imagem principal e galeria ou informe URLs públicas.
5. Salve o projeto.
6. Rode o QA para ver dados pendentes.
7. Copie o link `/p/<slug>` e abra em outro dispositivo.
8. Use **Histórico** para restaurar uma versão anterior quando necessário.

Cada atualização relevante preserva automaticamente a versão anterior no banco. Restaurar uma versão não apaga a atual: ela também permanece no histórico.

## Fluxo de prospecção

1. Pesquise categoria e cidade no Google Places, importe um CSV ou cadastre manualmente.
2. Revise os candidatos antes de importar.
3. Use a pontuação e os sinais do lead como triagem, não como verdade absoluta.
4. Quando houver site informado, rode a auditoria técnica.
5. Revise os campos encontrados e só então aprove a aplicação em campos vazios.
6. Gere o preview; o segmento sugere o template inicial.
7. Prepare uma mensagem para a fila.
8. Revise texto, canal, destinatário e permissão.
9. Copie a mensagem e faça o envio manualmente.
10. Registre resposta, interesse, recusa ou “não contatar”.

O CSV aceita até 100 linhas e reconhece cabeçalhos em português ou inglês:

```text
nome/name, categoria/category, cidade/city, estado/state/uf,
telefone/phone/whatsapp, site/website
```

A auditoria web aceita apenas HTTP/HTTPS, limita tamanho e redirecionamentos, bloqueia destinos locais/privados e nunca aplica dados extraídos sem uma ação explícita do operador.

## Preview público

A página `/p/[slug]`:

- funciona sem login;
- usa o snapshot salvo do projeto;
- rejeita projetos arquivados;
- renderiza o template escolhido em desktop e mobile;
- não expõe a área administrativa;
- usa `noindex` enquanto for um link de demonstração.

## APIs principais

```text
GET, POST          /api/businesses
GET, PATCH, DELETE /api/businesses/:id
GET, POST          /api/businesses/:id/audit

GET, POST          /api/projects
GET, PATCH, DELETE /api/projects/:id
POST               /api/projects/:id/duplicate
POST               /api/projects/:id/qa
GET                /api/projects/:id/versions
POST               /api/projects/:id/versions/:version/restore

GET, POST          /api/agent-runs
GET, PUT           /api/agent-runs/:id
GET                /api/audit-events

POST               /api/prospects/search
POST               /api/prospects/import
POST               /api/prospects/import-file
POST               /api/prospects/:id/preview

GET, POST          /api/outreach
PATCH, DELETE      /api/outreach/:id

POST               /api/uploads
GET                /api/system/readiness
POST               /api/auth/logout
GET                /api/config
```

Com exceção de login, logout, configuração mínima e preview público, as rotas internas exigem sessão e e-mail presente em `VITRINE_ADMIN_EMAILS`.

## Fundação para agentes

`agent_runs` recebe objetos versionados:

```json
{
  "schemaVersion": 1,
  "data": {}
}
```

Tipos previstos:

- `lead_finder`;
- `researcher`;
- `website_builder`;
- `sales`;
- `qa`;
- `deploy`.

Estados:

- `queued`;
- `running`;
- `completed`;
- `failed`;
- `cancelled`.

O orchestrator valida entrada, saída e transições. Workers futuros reservam um job atomicamente com `claim_agent_run`, atualizam heartbeat e usam `requeue_stale_agent_runs` para recuperar execuções abandonadas. Os agentes compartilham estado pelo banco e por contratos estruturados; não trocam texto livre entre si.

Fluxo futuro:

```text
Lead Finder → business → Researcher → evidências
            → Website Builder → preview → Sales (somente após política aprovada)
```

## Qualidade e validação

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run smoke:supabase
```

Os testes cobrem:

- validação de negócio e proveniência;
- limites de nota, confiança e payloads;
- geração e colisão de slug;
- criação de negócio e projeto;
- carregamento e bloqueio de preview público;
- transformação entre negócio, snapshot e preview;
- qualificação e importação de leads;
- QA de projeto;
- proteção SSRF da auditoria;
- extração e classificação do site auditado.

`npm run smoke:supabase` usa `.env.local`, valida tabelas, bucket `business-media`, criação/leitura de um preview por slug e reserva da fila `agent_runs`. O script cria registros temporários e remove tudo ao final.

## O que ainda não faz parte desta fase

- disparo automático de WhatsApp, e-mail ou mensagem social;
- prospecção em massa ou scraping agressivo;
- geração por IA sem revisão e validação;
- agente autônomo de vendas;
- cobrança e pagamento;
- deploy automático do site final do cliente;
- transformação/CDN de imagens e limpeza automática de arquivos órfãos;
- isolamento multiempresa com organizações e papéis.

Esses itens foram deliberadamente deixados fora para preservar segurança, consentimento e confiabilidade da fundação.
