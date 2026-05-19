# Arquitetura da API REST - SoftWorker

## Visão Geral

```
┌─────────────────────────────────────────────────────────────────┐
│                     Cliente Externo / IA                          │
│            (curl, JavaScript, Python, Serviços)                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    HTTP JSON Requests
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                     Next.js App Router                            │
│                  (web/src/app/api/resume/)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌─────────────┐   │
│  │ GET /api/resume  │  │ POST /api/resume │  │   Validação │   │
│  │                  │  │  (validar JSON)  │  │             │   │
│  │ Info + Docs      │  └──────────────────┘  └─────────────┘   │
│  └──────────────────┘           │                    │           │
│                                  ▼                    ▼           │
│                          ┌─────────────────────────────────┐    │
│                          │   Zod Schema Validation         │    │
│                          │ (resumeSchema, pdfRequestSchema)│    │
│                          └─────────────────────────────────┘    │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌─────────────┐   │
│  │POST /api/resume/ │  │POST /api/resume/ │  │ Rate Limit  │   │
│  │     pdf          │  │    preview       │  │ (4 req/60s) │   │
│  │                  │  │                  │  │             │   │
│  │ → PDF Binary     │  │ → HTML Response  │  └─────────────┘   │
│  └────────┬─────────┘  └────────┬─────────┘           │         │
│           │                     │                      │         │
│           └─────────────────────┼──────────────────────┘         │
│                                 │                                 │
│                    ┌────────────▼──────────────┐                │
│                    │  Server Services Layer    │                │
│                    ├───────────────────────────┤                │
│                    │ pdf.service.ts            │                │
│                    │ ├─ renderResumePdf()      │                │
│                    │                           │                │
│                    │ preview.service.ts        │                │
│                    │ ├─ renderResumeDocument() │                │
│                    └────────────┬──────────────┘                │
│                                 │                                 │
│                    ┌────────────▼──────────────┐                │
│                    │   External Dependencies   │                │
│                    ├───────────────────────────┤                │
│                    │ Playwright Chrome         │ → PDF          │
│                    │ Handlebars Templates      │ → HTML         │
│                    │ WeasyPrint (Python)       │                │
│                    └───────────────────────────┘                │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐                     │
│  │GET /api/resume/  │  │GET /api/resume/  │                     │
│  │   languages      │  │    schema        │                     │
│  │                  │  │                  │                     │
│  │ → JSON Array     │  │ → JSON Schema    │                     │
│  └──────────────────┘  └──────────────────┘                     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                             │
                    HTTP JSON Responses
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                     Cliente Externo / IA                          │
│      (Recebe PDF, HTML, JSON, Mensagens de Erro)                 │
└─────────────────────────────────────────────────────────────────┘
```

## Fluxo de Requisição

### 1. POST /api/resume/pdf (Geração de PDF)

```
1. Cliente envia:
   POST /api/resume/pdf
   {
     "language": "pt_BR",
     "resume": { ... dados JSON Resume ... }
   }

2. Next.js recebe requisição
   ├─ validateJsonRequest() → Valida JSON
   └─ Verifica rate limit (4/60s)

3. Validação Zod
   ├─ pdfRequestSchema.parse(body)
   └─ Se inválido → Erro 400

4. Renderização
   ├─ renderResumePdf()
   │  ├─ renderResumeDocument() → Gera HTML
   │  ├─ Playwright Chrome → Renderiza em PDF
   │  └─ Buffer → PDF binário

5. Resposta
   ├─ Content-Type: application/pdf
   ├─ Content-Disposition: attachment
   └─ Body: PDF Binary (Buffer)

6. Cliente recebe
   └─ Arquivo curriculo.pdf
```

### 2. POST /api/resume (Validação)

```
1. Cliente envia:
   POST /api/resume
   {
     "language": "pt_BR",
     "resume": { ... dados JSON Resume ... }
   }

2. Validação Zod
   ├─ Verifica estrutura obrigatória
   ├─ Verifica tipos de dados
   └─ Verifica email, URL, datas

3. Se válido → Resposta 200
   {
     "success": true,
     "message": "Resume is valid",
     "validationState": { ... }
   }

4. Se inválido → Resposta 400
   {
     "error": "Resume validation failed",
     "details": {
       "issues": [ ... ],
       "byPath": { ... }
     }
   }
```

### 3. POST /api/resume/preview (HTML Preview)

```
1. Cliente envia:
   POST /api/resume/preview
   {
     "language": "pt_BR",
     "resume": { ... }
   }

2. Validação + Renderização
   ├─ pdfRequestSchema.parse()
   └─ renderResumeDocument()
      └─ Handlebars templates + dados → HTML

3. Resposta 200
   {
     "success": true,
     "html": "<html>...</html>",
     "language": "pt_BR"
   }

4. Cliente exibe HTML em iframe ou div
```

## Estrutura de Pastas

```
web/
├── src/
│   ├── app/
│   │   └── api/
│   │       └── resume/                          ← Rotas API
│   │           ├── route.ts                     ← GET/POST base
│   │           ├── utils.ts                     ← Helpers
│   │           ├── pdf/
│   │           │   └── route.ts                 ← POST PDF
│   │           ├── preview/
│   │           │   └── route.ts                 ← POST Preview HTML
│   │           ├── languages/
│   │           │   └── route.ts                 ← GET Idiomas
│   │           └── schema/
│   │               └── route.ts                 ← GET Schema
│   │
│   ├── server/
│   │   ├── services/
│   │   │   ├── pdf.service.ts                   ← Renderiza PDF
│   │   │   └── preview.service.ts               ← Renderiza HTML
│   │   ├── trpc/                                ← tRPC (client)
│   │   └── actions/                             ← Server actions
│   │
│   ├── schemas/
│   │   ├── resume.schema.ts                     ← Zod validation
│   │   ├── pdf.schema.ts                        ← Request validation
│   │   └── resume-field.schema.ts               ← Field validators
│   │
│   ├── lib/
│   │   ├── rate-limit.ts                        ← Rate limiting
│   │   └── trpc.ts                              ← tRPC setup
│   │
│   └── constants/
│       └── workspace.ts                         ← Defaults
│
├── API.md                                        ← Documentação API
├── examples/
│   ├── api-usage.md                             ← Exemplos de código
│   └── api-requests.http                        ← HTTP requests
└── package.json
```

## Componentes Principais

### 1. Route Handlers (`web/src/app/api/resume/*.ts`)

```typescript
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  // 1. Validar JSON
  const { body, error } = await validateJsonRequest(request)
  if (error) return error

  // 2. Parse com Zod
  const parsed = pdfRequestSchema.parse(body)

  // 3. Processar
  const result = await renderResumePdf(...)

  // 4. Responder
  return createPdfResponse(result, filename)
}

export async function GET() {
  return createJsonResponse({ ... })
}
```

### 2. Validação (`web/src/schemas/resume.schema.ts`)

```typescript
export const resumeSchema = z.object({
  basics: basicsSchema,              // Obrigatório
  work: z.array(workSchema).optional(),
  education: z.array(educationSchema).optional(),
  // ... outros campos opcionais
})

export function validateResume(resume, language) {
  const result = resumeSchema.safeParse(resume)
  if (result.success) return { issues: [] }
  return mapValidationIssues(result.error.issues, language)
}
```

### 3. Rate Limiting (`web/src/lib/rate-limit.ts`)

```typescript
export const rateLimit = async ({ namespace, identifier, limit, windowInSeconds }) => {
  // namespace: 'api:pdf:generate'
  // identifier: IP do cliente (x-forwarded-for ou x-real-ip)
  // limit: 4
  // windowInSeconds: 60
  
  try {
    await limiter.consume(identifier)
    return { allowed: true, remaining: ... }
  } catch (error) {
    return { allowed: false, retryAfter: ... }
  }
}
```

### 4. Renderização (`web/src/server/services/`)

```typescript
// pdf.service.ts
async function renderResumePdf(language, resume) {
  const html = await renderResumeDocument(resume, language)
  const browser = await getBrowser() // Playwright Chrome
  const pdf = await page.pdf({ format: 'A4', ... })
  return Buffer.from(pdf)
}

// preview.service.ts
async function renderResumeDocument(resume, language) {
  const context = buildTemplateContext(resume, language)
  const html = renderHandlebars(template, context)
  return html
}
```

## Fluxo de Dados

```
Cliente Input JSON
        ↓
validateJsonRequest() ← Valida JSON syntax
        ↓
pdfRequestSchema.parse() ← Valida tipos Zod
        ↓
resumeSchema.parse() ← Valida estrutura Resume
        ↓
Rate Limit Check ← Verifica se está limitado
        ↓
renderResumePdf() ou renderResumeDocument()
        ↓
Templates (Handlebars) + Context
        ↓
HTML String
        ↓
Playwright Chrome (PDF) ou Return HTML
        ↓
createPdfResponse() ou createJsonResponse()
        ↓
HTTP Response ao Cliente
```

## Estados e Erros

```
Requisição
    │
    ├─ ✅ Válida
    │   ├─ JSON válido
    │   ├─ Tipos corretos
    │   ├─ Dados obrigatórios presentes
    │   └─ Rate limit OK
    │       └─ Processar → 200 OK
    │
    └─ ❌ Inválida
        ├─ JSON syntax inválido → 400 Bad Request
        ├─ Tipos incorretos (Zod) → 400 Validation failed
        ├─ Dados obrigatórios faltando → 400 Validation failed
        ├─ Rate limit excedido → 429 Too Many Requests
        ├─ Method não permitido → 405 Method Not Allowed
        └─ Erro interno → 500 Internal Server Error
```

## Headers HTTP

### Request

```
POST /api/resume/pdf HTTP/1.1
Host: localhost:3000
Content-Type: application/json
Content-Length: 1234
X-Forwarded-For: 192.168.1.100
X-Real-IP: 192.168.1.100

{ "language": "pt_BR", "resume": { ... } }
```

### Response (PDF)

```
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="curriculo.pdf"
Content-Length: 98765
Cache-Control: no-cache

[Binary PDF Data]
```

### Response (JSON)

```
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 1234

{ "success": true, ... }
```

### Response (Erro)

```
HTTP/1.1 400 Bad Request
Content-Type: application/json
Content-Length: 456

{ "error": "Validation failed", "details": { ... } }
```

## Testes Recomendados

### Unit Tests
- [ ] Validação Zod de cada schema
- [ ] Renderização de templates
- [ ] Rate limiting

### Integration Tests
- [ ] POST /api/resume (validação)
- [ ] POST /api/resume/pdf (geração)
- [ ] POST /api/resume/preview (HTML)
- [ ] GET endpoints (info, languages, schema)
- [ ] Error handling

### E2E Tests
- [ ] Fluxo completo: enviar JSON → receber PDF
- [ ] Fluxo com erros de validação
- [ ] Rate limiting em ação
- [ ] Diferentes idiomas

## Performance & Escalabilidade

### Atual
- Sincronous processing
- PDF gerado em ~2-5 segundos
- Limitado por Playwright Chrome
- Rate limit: 4 PDF/min por IP

### Futuro (Sugerido)
- Async jobs (Bull, BullMQ)
- Worker pool para PDF generation
- Caching de PDFs gerados
- CDN para serving
- Database para persistência

---

**Diagrama ASCII criado para facilitar compreensão da arquitetura para outras IAs**
