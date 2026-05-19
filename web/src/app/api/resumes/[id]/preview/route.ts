import { type NextRequest } from 'next/server'
import { renderResumeDocument } from '@/server/services/preview.service'
import { createErrorResponse, createJsonResponse } from '@/app/api/utils'
import { getResumeById } from '@/lib/resume.repository'

export const runtime = 'nodejs'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params

  try {
    const record = getResumeById(id)

    if (!record) {
      return createErrorResponse('Resume not found', 404)
    }

    const html = await renderResumeDocument(record.resume, record.language)

    return createJsonResponse({
      success: true,
      html,
      language: record.language,
    })
  } catch (error) {
    return createErrorResponse(
      error instanceof Error ? error.message : 'Failed to generate preview',
      500,
    )
  }
}
