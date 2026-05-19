import { type NextRequest } from 'next/server'
import { pdfRequestSchema } from '@/schemas/pdf.schema'
import { renderResumeDocument } from '@/server/services/preview.service'
import { createErrorResponse, validateJsonRequest, createJsonResponse, handleZodError } from '@/app/api/utils'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const { body, error } = await validateJsonRequest(request)

  if (error) {
    return error
  }

  try {
    const parsed = pdfRequestSchema.parse(body)

    const html = await renderResumeDocument(parsed.resume, parsed.language)

    return createJsonResponse({
      success: true,
      html,
      language: parsed.language,
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Zod')) {
      return handleZodError(error as unknown as import('zod').ZodError<unknown>)
    }

    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to generate preview',
      400,
    )
  }
}

export async function GET() {
  return createErrorResponse(
    'POST with resume data to generate a preview',
    405,
  )
}
