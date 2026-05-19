import { type NextRequest } from 'next/server'
import { pdfRequestSchema } from '@/schemas/pdf.schema'
import { validateResume } from '@/schemas/resume.schema'
import { createJsonResponse, createErrorResponse, validateJsonRequest, handleZodError } from '@/app/api/utils'
import { getResumeById, updateResume, deleteResume } from '@/lib/resume.repository'

export const runtime = 'nodejs'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params

  try {
    const record = getResumeById(id)

    if (!record) {
      return createErrorResponse('Resume not found', 404)
    }

    return createJsonResponse({ success: true, data: record })
  } catch (error) {
    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to get resume',
      500,
    )
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const { body, error } = await validateJsonRequest(request)

  if (error) return error

  try {
    const parsed = pdfRequestSchema.parse(body)

    const validationState = validateResume(parsed.resume, parsed.language)

    if (validationState.issues.length > 0) {
      return createErrorResponse('Resume validation failed', 400, {
        issues: validationState.issues,
        byPath: validationState.byPath,
      })
    }

    const name = (parsed.resume.basics as { name?: string })?.name ?? 'Unnamed'

    const updated = updateResume(id, name, parsed.language, parsed.resume)

    if (!updated) {
      return createErrorResponse('Resume not found', 404)
    }

    return createJsonResponse({ success: true, data: updated })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Zod')) {
      return handleZodError(error as unknown as import('zod').ZodError<unknown>)
    }

    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to update resume',
      400,
    )
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params

  try {
    const deleted = deleteResume(id)

    if (!deleted) {
      return createErrorResponse('Resume not found', 404)
    }

    return createJsonResponse({ success: true, message: 'Resume deleted' })
  } catch (error) {
    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to delete resume',
      500,
    )
  }
}
