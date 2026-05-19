# SoftWorker Web

Interface local do SoftWorker para editar currículos e acompanhar a pré-visualização do PDF em tempo real.

## Requisitos

- Node.js 22+ recomendado
- npm 10+

## Rodando localmente

Na pasta `web/`:

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Fluxo de desenvolvimento

O editor oferece dois modos:

- `Formulário`: edição estruturada dos campos do currículo
- `JSON`: edição direta da fonte JSON

A coluna da direita renderiza a pré-visualização do documento final e também permite baixar:

- `Baixar JSON`
- `Baixar PDF`

## Checks úteis

```bash
npm run lint
npm run typecheck
```

## Estrutura resumida

- `src/app/`: shell principal da aplicação
- `src/app/api/`: rotas REST públicas
- `src/components/workspace/`: editor, cabeçalho e seções
- `src/components/preview/`: painel e frame da pré-visualização
- `src/server/services/`: renderização HTML/PDF usada pela interface
- `src/lib/db.ts`: banco SQLite local (`.data/softworker.db`)
- `src/lib/resume.repository.ts`: operações CRUD de currículos

Para instruções do repositório inteiro, incluindo a CLI Python, veja o README da raiz.

---

## API REST

O servidor expõe uma API REST em `/api` pronta para ser consumida por outros sistemas, scripts ou agentes de IA. Não há autenticação — qualquer cliente com acesso ao servidor pode usar os endpoints.

O corpo das requisições e respostas é sempre `application/json`, exceto no download de PDF.

### Endpoints de geração (sem persistência)

Processam os dados enviados na hora e descartam tudo ao final. Úteis para integração pontual.

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/resume` | Informações da API |
| `POST` | `/api/resume` | Valida um currículo JSON |
| `POST` | `/api/resume/pdf` | Gera PDF a partir do JSON enviado |
| `POST` | `/api/resume/preview` | Gera HTML preview a partir do JSON enviado |
| `GET` | `/api/resume/languages` | Lista idiomas suportados (`pt_BR`, `en_US`) |
| `GET` | `/api/resume/schema` | Documentação dos campos do currículo |

### Endpoints de persistência (CRUD)

Salvam os currículos no banco SQLite local. Use para criar, editar, visualizar e exportar currículos armazenados.

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/resumes` | Lista todos os currículos salvos |
| `POST` | `/api/resumes` | Salva um novo currículo (valida antes de gravar) |
| `GET` | `/api/resumes/:id` | Retorna um currículo pelo ID |
| `PUT` | `/api/resumes/:id` | Substitui os dados de um currículo existente |
| `DELETE` | `/api/resumes/:id` | Remove um currículo |
| `GET` | `/api/resumes/:id/pdf` | Gera e baixa o PDF do currículo salvo |
| `GET` | `/api/resumes/:id/preview` | Retorna o HTML preview do currículo salvo |

---

### Formato do currículo

Todos os endpoints que recebem ou retornam um currículo usam o formato [JSON Resume](https://jsonresume.org/schema/). O envelope da requisição é:

```json
{
  "language": "pt_BR",
  "resume": {
    "basics": {
      "name": "Nome Completo",
      "label": "Cargo",
      "email": "email@exemplo.com",
      "phone": "+55 11 99999-9999"
    }
  }
}
```

`language` aceita `pt_BR` ou `en_US`. O campo `basics` é obrigatório; todas as demais seções (`work`, `education`, `skills`, `projects`, `languages`, `certificates`, `awards`, `publications`, `volunteer`, `interests`, `references`) são opcionais.

---

### Exemplos de uso

#### Salvar um currículo

```bash
curl -X POST http://localhost:3000/api/resumes \
  -H "Content-Type: application/json" \
  -d '{
    "language": "pt_BR",
    "resume": {
      "basics": {
        "name": "João Silva",
        "label": "Desenvolvedor Full Stack",
        "email": "joao@exemplo.com",
        "phone": "+55 11 98888-8888"
      }
    }
  }'
```

Resposta:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "João Silva",
    "language": "pt_BR",
    "resume": { ... },
    "created_at": "2026-05-19T18:00:00.000Z",
    "updated_at": "2026-05-19T18:00:00.000Z"
  }
}
```

#### Listar currículos salvos

```bash
curl http://localhost:3000/api/resumes
```

#### Buscar um currículo

```bash
curl http://localhost:3000/api/resumes/550e8400-e29b-41d4-a716-446655440000
```

#### Atualizar um currículo

```bash
curl -X PUT http://localhost:3000/api/resumes/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{ "language": "pt_BR", "resume": { ... } }'
```

#### Baixar o PDF de um currículo salvo

```bash
curl http://localhost:3000/api/resumes/550e8400-e29b-41d4-a716-446655440000/pdf \
  --output curriculo.pdf
```

#### Gerar PDF direto (sem salvar)

```bash
curl -X POST http://localhost:3000/api/resume/pdf \
  -H "Content-Type: application/json" \
  -d '{ "language": "pt_BR", "resume": { ... } }' \
  --output curriculo.pdf
```

---

### Rate limiting

O endpoint `POST /api/resume/pdf` aceita no máximo **4 requisições por 60 segundos** por IP. Os demais endpoints não têm limite.

Quando o limite é excedido:

```json
{ "error": "Too many requests. Please try again in a few moments." }
```

HTTP `429 Too Many Requests`.

---

### Respostas de erro

```json
{ "error": "Mensagem descritiva do erro" }
```

| Código | Significado |
|--------|-------------|
| `400` | JSON inválido ou campos obrigatórios ausentes |
| `404` | Currículo não encontrado |
| `405` | Método HTTP não permitido |
| `429` | Rate limit excedido |
| `500` | Erro interno do servidor |
