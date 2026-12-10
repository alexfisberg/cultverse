# cultVERSE · site

Site da cultVERSE (cultverse.com.br): Astro (páginas estáticas) + Sanity (painel em `/admin`) + Cloudflare Pages (hospedagem e formulários).

```
src/pages/          páginas do site
src/components/     molduras de carta, botões, fio de Ariadne, cartões, formulários
src/lib/conteudo.ts busca o conteúdo na Sanity (com reserva em src/data/reserva.ts)
studio/             modelo de conteúdo do painel (schemas)
functions/api/      formulários: /api/inscrever e /api/contato (Cloudflare Pages Functions)
agendador/          Worker diário para publicar posts agendados
seed/               conteúdo inicial para importar na Sanity
```

Enquanto a Sanity não tiver conteúdo publicado (ou estiver fora do ar), o site usa o conteúdo de `src/data/reserva.ts`. Assim ele nunca vai ao ar vazio.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:4321  ·  painel em http://localhost:4321/admin
```

## Colocar no ar: passo a passo

### 1. Cloudflare Pages

1. Cloudflare → **Workers & Pages** → Create → **Pages** → *Connect to Git* → escolha este repositório.
2. Configuração de build:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Em *Environment variables* (Production e Preview):
   - `PUBLIC_SANITY_PROJECT_ID` = `9l6j8whf`
   - `SITE_URL` = `https://cultverse.pages.dev` (depois, `https://cultverse.com.br`)
   - `NODE_VERSION` = `22`
4. Salve e faça o deploy. O site fica em `https://<nome>.pages.dev`.

### 2. Sanity: liberar o endereço do site

sanity.io/manage → projeto **9l6j8whf** → **API** → **CORS origins** → *Add origin*:
- `https://<nome>.pages.dev`, marcando **Allow credentials** (é o que deixa o painel /admin funcionar)
- `http://localhost:4321`, também com credenciais, para testar no computador

Confirme também que o dataset **production** existe (aba *Datasets*) e está como **Public**, para o site poder ler o conteúdo publicado.

### 3. Conteúdo inicial

```bash
npx sanity login
npm run seed          # importa 40 documentos: conteúdos, palavras, mitos e destaques, com imagens
```

Para regerar o arquivo a partir de `src/data/reserva.ts`: `npx tsx scripts/gerar-seed.ts`.

### 4. Publicar ao clicar "Publish"

1. Cloudflare Pages → projeto → Settings → Builds → **Deploy hooks** → crie um (`sanity`, branch `main`). Copie a URL.
2. sanity.io/manage → **API** → **Webhooks** → Create:
   - URL: a do deploy hook · Dataset: production · Trigger on: Create, Update, Delete
   - Filter: `_type in ["conteudo", "palavraChave", "personagem", "acervoDestaques"]`
   - HTTP method: POST. Desmarque *Include drafts*.

Cada publicação gera um build de cerca de 1 minuto. O plano gratuito da Cloudflare permite 500 builds por mês.

### 5. Posts agendados (opcional)

Um conteúdo com data futura fica fora do site até a data chegar. O Worker em `agendador/` roda todo dia às 6h05 (horário de Brasília) e só pede um build quando há texto novo para entrar.

```bash
cd agendador
npx wrangler deploy
npx wrangler secret put DEPLOY_HOOK      # cole a URL do deploy hook
```

### 6. Formulários e e-mails (Brevo)

Sem configuração, os formulários respondem "ok" e só registram no log (modo de teste). Para valer:

| Variável (Pages → Settings → Variables, tipo *Secret* para a chave) | Exemplo |
|---|---|
| `BREVO_API_KEY` | chave da API do Brevo |
| `BREVO_LISTAS` | `{"newsletter":3,"codigo-arcana":4,"clube":5,"questionario":6}` (ids das listas no Brevo) |
| `EMAIL_CONTATO` | e-mail da Anna, que recebe o formulário de contato |
| `EMAIL_REMETENTE` | remetente verificado no Brevo |

### 7. Domínio

Pages → Custom domains → `cultverse.com.br`. Depois, atualize `SITE_URL` e adicione o domínio nas origens CORS da Sanity.

## Pendências de conteúdo

Os textos entre colchetes aparecem no site com contorno tracejado:

- texto de apoio da abertura
- apresentação da Anna e CRP
- textos do Código Arcana
- pergunta e resposta sobre psicoterapia no FAQ
- dados da Política de Privacidade
- ensaios completos
