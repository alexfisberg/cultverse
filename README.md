# cultVERSE · site

Site da cultVERSE (cultverse.com.br): Astro (páginas estáticas) + Sanity (painel em `/admin`) + um Worker da Cloudflare (hospedagem, formulários e publicação agendada).

```
src/pages/          páginas do site
src/components/     molduras de carta, botões, fio de Ariadne, cartões, formulários
src/lib/conteudo.ts busca o conteúdo na Sanity (com reserva em src/data/reserva.ts)
studio/             modelo de conteúdo do painel (schemas)
worker/             Worker: serve dist/, formulários /api/inscrever e /api/contato, cron diário
wrangler.jsonc      configuração do Worker
seed/               conteúdo inicial para importar na Sanity
```

Enquanto a Sanity não tiver conteúdo publicado (ou estiver fora do ar), o site usa o conteúdo de `src/data/reserva.ts`. Assim ele nunca vai ao ar vazio.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:4321  ·  painel em http://localhost:4321/admin
```

## Colocar no ar: passo a passo

### 1. Cloudflare (Worker com Git)

O projeto `cultverse` já está ligado ao repositório. Em **Workers & Pages → cultverse → Settings → Builds**:
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (padrão)
- Variáveis de build: `PUBLIC_SANITY_PROJECT_ID` = `9l6j8whf`, `NODE_VERSION` = `22`, `SITE_URL` = endereço do site (padrão: https://cultverse.alexfisberg.workers.dev)

Cada push na branch `main` gera um build. O site fica em `https://cultverse.<sua-conta>.workers.dev`.

### 2. Sanity: liberar o endereço do site

sanity.io/manage → projeto **9l6j8whf** → **API** → **CORS origins** → *Add origin*:
- o endereço `workers.dev` do site, marcando **Allow credentials** (é o que deixa o painel /admin funcionar)
- `http://localhost:4321`, também com credenciais, para testar no computador

Confirme também que o dataset **production** existe (aba *Datasets*) e está como **Public**, para o site poder ler o conteúdo publicado.

### 3. Conteúdo inicial

```bash
npx sanity login
npm run seed          # importa 40 documentos: conteúdos, palavras, mitos e destaques, com imagens
```

Para regerar o arquivo a partir de `src/data/reserva.ts`: `npx tsx scripts/gerar-seed.ts`.

### 4. Publicar ao clicar "Publish"

1. Cloudflare → cultverse → Settings → Builds → **Deploy Hooks** → crie um (`sanity`, branch `main`). Copie a URL.
2. sanity.io/manage → **API** → **Webhooks** → Create:
   - URL: a do deploy hook · Dataset: production · Trigger on: Create, Update, Delete
   - Filter: `_type in ["conteudo", "palavraChave", "personagem", "acervoDestaques", "paginaInicial", "textosSite", "categoria", "eixo"]`
   - HTTP method: POST. Desmarque *Include drafts*.

### 5. Posts agendados

Um conteúdo com data futura fica fora do site até a data chegar. O próprio Worker roda todo dia às 6h05 (horário de Brasília) e só pede um build quando há texto novo. Para ativar, adicione a URL do deploy hook como segredo **`DEPLOY_HOOK_URL`** em cultverse → Settings → Variables and Secrets.

### 6. Formulários e e-mails (Brevo)

Sem configuração, os formulários respondem "ok" e só registram no log (modo de teste). Para valer:

| Variável (cultverse → Settings → Variables and Secrets; a chave como *Secret*) | Exemplo |
|---|---|
| `BREVO_API_KEY` | chave da API do Brevo |
| `BREVO_LISTAS` | `{"newsletter":3,"codigo-arcana":4,"clube":5,"questionario":6}` (ids das listas no Brevo) |
| `EMAIL_CONTATO` | e-mail da Anna, que recebe o formulário de contato |
| `EMAIL_REMETENTE` | remetente verificado no Brevo |

### 7. Domínio

cultverse → Settings → Domains & Routes → Add → Custom domain → `cultverse.com.br`. Depois, atualize `SITE_URL` e adicione o domínio nas origens CORS da Sanity.

## Atualização: categorias e eixos editáveis (rodar uma vez)

Depois de puxar esta versão, na pasta do projeto:

```bash
npx sanity exec scripts/migrar-categorias.ts --with-user-token
```

Cria as categorias (Ensaio, Nota, Ensaio visual, Vídeo) e os eixos, e liga cada conteúdo a eles. Depois disso, a Anna renomeia ou cria categorias e eixos no painel.

## Modo de edição no site

Quem entra no painel (`/admin`) passa a ver, em qualquer página do site, o botão **Editar esta página** (canto inferior esquerdo). Os textos contornados ficam editáveis ali mesmo; as imagens da home ganham **Trocar imagem**. **Publicar alterações** grava na Sanity e o site se atualiza em ~1 minuto (pelo webhook).

- Textos soltos das páginas ficam em **Textos do site** no painel; apagar um item volta ao texto original.
- Para marcar um texto novo como editável no código: `<T k="pagina.trecho" tag="p">Texto original</T>`.
- O login usado é o do painel, guardado no navegador (`auth.loginMethod = 'token'` em `sanity.config.ts`). Depois desta atualização, é preciso **sair e entrar de novo no painel** uma vez.

## Novidades por e-mail (estilo Substack)

- Faixa de assinatura antes do rodapé, página `/novidades` e feed `/rss.xml`.
- Envio automático: todo dia às 8h, se houver texto novo nas últimas 24h, o Worker cria e dispara uma campanha no Brevo para a lista `newsletter`, com capa, resumo e link de cada texto. Para ligar, em cultverse → Settings → Variables and Secrets: `NEWSLETTER_AUTOMATICA` = `sim`, além de `BREVO_API_KEY`, `BREVO_LISTAS` e `EMAIL_REMETENTE` (remetente verificado no Brevo).

## O painel

- **Conteúdos:** "Novo ensaio", "Nova nota", "Novo ensaio visual" e "Novo vídeo" já abrem com a categoria escolhida. A categoria pode ser trocada ou criada na hora ("Criar").
- **Categorias e Eixos:** nomes editáveis; cada categoria tem um tipo de página (texto com capa, nota, sequência de imagens ou vídeo). É uma página só; datas, endereço, SEO e relacionados ficam em "Mais opções".
- **Página inicial:** título, palavra em destaque, texto de apoio, imagem da abertura, os 4 cards de "Novas perspectivas", apresentação e foto da Anna e perguntas frequentes. Campo vazio = o site usa o texto padrão (`src/data/home.ts`).
- **Destaques do acervo:** os 3 conteúdos do carrossel de /conteudos.
- O painel está em português e com as cores da cultVERSE.

## Pendências de conteúdo

Os textos entre colchetes aparecem no site com contorno tracejado:

- texto de apoio da abertura
- apresentação da Anna e CRP
- textos do Código Arcana
- pergunta e resposta sobre psicoterapia no FAQ
- dados da Política de Privacidade
- ensaios completos
