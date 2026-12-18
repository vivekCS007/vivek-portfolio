import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { selectRows } from '../src/features/coding/stats.js'
import { refresh } from './sync.mjs'

export const cachePath = resolve('.cache/coding-stats.json')
export async function readFileStats(path = cachePath) {
  try {
    return selectRows(JSON.parse(await readFile(path, 'utf8')))
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error
    if (error instanceof SyntaxError)
      console.warn('Unreadable stats cache. Using the bundled snapshot.')
    return selectRows()
  }
}

export async function writeStats(path, rows) {
  await mkdir(dirname(path), { recursive: true })
  const tmp = path + '.' + randomUUID() + '.tmp'
  await writeFile(tmp, JSON.stringify(rows) + '\n', 'utf8')
  await rename(tmp, path)
}

export async function refreshFile(path = cachePath, options = {}) {
  const previous = await readFileStats(path)
  const result = await refresh(previous, options)
  await writeStats(path, result.rows)
  return result
}
