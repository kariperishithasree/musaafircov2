import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const DATA_DIR = path.join(process.cwd(), 'data')

async function ensureDir() {
  await mkdir(DATA_DIR, { recursive: true })
}

export async function readCollection<T>(filename: string): Promise<T[]> {
  await ensureDir()
  const filePath = path.join(DATA_DIR, filename)
  try {
    const raw = await readFile(filePath, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function appendRecord<T>(filename: string, record: T): Promise<T[]> {
  const existing = await readCollection<T>(filename)
  const updated = [record, ...existing]
  await ensureDir()
  await writeFile(path.join(DATA_DIR, filename), JSON.stringify(updated, null, 2), 'utf8')
  return updated
}

export async function updateRecords<T>(
  filename: string,
  updater: (records: T[]) => T[]
): Promise<T[]> {
  const existing = await readCollection<T>(filename)
  const updated = updater(existing)
  await ensureDir()
  await writeFile(path.join(DATA_DIR, filename), JSON.stringify(updated, null, 2), 'utf8')
  return updated
}
