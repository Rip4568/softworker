import { getDb } from '@/lib/db'
import type { JsonObject } from '@/types/resume/json/json-object'
import type { ResumeLanguage } from '@/types/ui/resume-language'

export type ResumeRecord = {
  id: string
  name: string
  language: ResumeLanguage
  resume_json: string
  created_at: string
  updated_at: string
}

export type ResumeRow = ResumeRecord & {
  resume: JsonObject
}

function toRow(record: ResumeRecord): ResumeRow {
  return {
    ...record,
    resume: JSON.parse(record.resume_json) as JsonObject,
  }
}

export function listResumes(): ResumeRow[] {
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM resumes ORDER BY updated_at DESC')
    .all() as ResumeRecord[]
  return rows.map(toRow)
}

export function getResumeById(id: string): ResumeRow | null {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM resumes WHERE id = ?')
    .get(id) as ResumeRecord | undefined
  return row ? toRow(row) : null
}

export function createResume(
  id: string,
  name: string,
  language: ResumeLanguage,
  resume: JsonObject,
): ResumeRow {
  const db = getDb()
  const now = new Date().toISOString()
  const json = JSON.stringify(resume)

  db.prepare(
    'INSERT INTO resumes (id, name, language, resume_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(id, name, language, json, now, now)

  return toRow({
    id,
    name,
    language,
    resume_json: json,
    created_at: now,
    updated_at: now,
  })
}

export function updateResume(
  id: string,
  name: string,
  language: ResumeLanguage,
  resume: JsonObject,
): ResumeRow | null {
  const db = getDb()
  const now = new Date().toISOString()
  const json = JSON.stringify(resume)

  const result = db
    .prepare(
      'UPDATE resumes SET name = ?, language = ?, resume_json = ?, updated_at = ? WHERE id = ?',
    )
    .run(name, language, json, now, id)

  if (result.changes === 0) return null

  return toRow({
    id,
    name,
    language,
    resume_json: json,
    created_at: now,
    updated_at: now,
  })
}

export function deleteResume(id: string): boolean {
  const db = getDb()
  const result = db.prepare('DELETE FROM resumes WHERE id = ?').run(id)
  return result.changes > 0
}
