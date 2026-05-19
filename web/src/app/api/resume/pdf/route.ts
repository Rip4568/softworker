import { type NextRequest } from 'next/server'
import { pdfRequestSchema } from '@/schemas/pdf.schema'
import { renderResumePdf } from '@/server/services/pdf.service'
import { rateLimit, rateLimitIdentifier } from '@/lib/rate-limit'
import { createErrorResponse, validateJsonRequest, createPdfResponse, handleZodError } from '@/app/api/utils'

export const runtime = 'nodejs'

const RATE_LIMIT = {
  limit: 4,
  windowInSeconds: 60,
} as const

export async function POST(request: NextRequest) {
  const { body, error } = await validateJsonRequest(request)

  if (error) {
    return error
  }

  try {
    const ratelimitCheck = await rateLimit({
      namespace: 'api:pdf:generate',
      identifier: rateLimitIdentifier(request.headers),
      ...RATE_LIMIT,
    })

    if (!ratelimitCheck.allowed) {
      return createErrorResponse(
        'Too many requests. Please try again in a few moments.',
        429,
      )
    }

    const parsed = pdfRequestSchema.parse(body)

    const pdf = await renderResumePdf(parsed.language, parsed.resume)

    const filename =
      parsed.language === 'pt_BR' ? 'curriculo.pdf' : 'resume.pdf'

    return createPdfResponse(pdf, filename)
  } catch (error) {
    if (error instanceof Error && error.message.includes('Zod')) {
      return handleZodError(error as unknown as import('zod').ZodError<unknown>)
    }

    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to generate PDF',
      400,
    )
  }
}

export async function GET() {
  return createErrorResponse(
    'POST with resume data to generate a PDF',
    405,
  )
}
