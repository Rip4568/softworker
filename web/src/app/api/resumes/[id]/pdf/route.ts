import { type NextRequest } from 'next/server'
import { renderResumePdf } from '@/server/services/pdf.service'
import { rateLimit, rateLimitIdentifier } from '@/lib/rate-limit'
import { createErrorResponse, createPdfResponse } from '@/app/api/utils'
import { getResumeById } from '@/lib/resume.repository'

export const runtime = 'nodejs'

const RATE_LIMIT = {
  limit: 4,
  windowInSeconds: 60,
} as const

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { id } = await params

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

    const record = getResumeById(id)

    if (!record) {
      return createErrorResponse('Resume not found', 404)
    }

    const pdf = await renderResumePdf(record.language, record.resume)

    const filename = record.language === 'pt_BR' ? 'curriculo.pdf' : 'resume.pdf'

    return createPdfResponse(pdf, filename)
  } catch (error) {
    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to generate PDF',
      500,
    )
  }
}
