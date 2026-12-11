import { LINK_CATALOG, normalizeLink } from './linkCatalog.js'
import { SIMAKRIS_DATA } from './regions.js'

export const SPREADSHEET_URL = 'https://docs.google.com/spreadsheets/d/1i12ILwjDjmZuX2NfX8AVXj6y9RPhaiodT3prrU2UfBg/gviz/tq?tqx=out%3Acsv&sheet=Sheet1'

const columns = [
  ['Gereja-Rohaniwan', 'rumahIbadah.gereja'],
  ['Gereja Ramah Anak', 'rumahIbadah.ramahAnak'],
  ['Gereja Ramah Disabilitas', 'rumahIbadah.disabilitas'],
  ['Objek Budaya', 'obkk.objekBudaya'],
  ['Sanggar Budaya', 'obkk.sanggarBudaya'],
  ['Guru PAK', 'pendidikan.guruPak'],
  ['Mapping Guru PAK - Sekolah', 'pendidikan.mappingSekolah'],
  ['Bimwin', 'bimwin.bimwin'],
  ['Bimkel', 'bimwin.bimkel']
]

const paths = new Set(columns.map(([, path]) => path))
export const SPREADSHEET_IDS = new Set(LINK_CATALOG.filter(entry =>
  entry.type === 'region' && paths.has(entry.path.slice(1).join('.'))
).map(entry => entry.id))

export function emptySpreadsheetLinks() {
  return Object.fromEntries([...SPREADSHEET_IDS].map(id => [id, '']))
}

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  let closed = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (char === '"') { quoted = false; closed = true }
      else field += char
    } else if (char === ',' || char === '\n' || char === '\r') {
      row.push(field)
      field = ''
      closed = false
      if (char !== ',') {
        rows.push(row)
        row = []
        if (char === '\r' && text[i + 1] === '\n') i++
      }
    } else if (char === '"' && !field && !closed) {
      quoted = true
    } else {
      if (closed || char === '"') throw new Error('Format CSV tidak valid.')
      field += char
    }
  }
  if (quoted) throw new Error('Format CSV tidak lengkap.')
  if (field || row.length || closed) rows.push([...row, field])
  return rows
}

function normalizeRegion(name) {
  return name.toLowerCase().replace(/\./g, ' ').replace(/\bkabupaten\b/g, 'kab').replace(/\s+/g, ' ').trim()
}

export function parseSpreadsheetLinks(csv) {
  const [header, ...rows] = parseCsv(csv.replace(/^\uFEFF/, ''))
  if (!header) throw new Error('Spreadsheet kosong.')
  const required = ['Kab/Kota', ...columns.map(([name]) => name)]
  const indexes = required.map(name => {
    const index = header.indexOf(name)
    if (index < 0 || header.lastIndexOf(name) !== index) throw new Error(`Kolom "${name}" tidak ditemukan atau duplikat.`)
    return index
  })
  const regions = new Map(Object.entries(SIMAKRIS_DATA).map(([key, region]) => [normalizeRegion(region.name), key]))
  const seen = new Set()
  const result = emptySpreadsheetLinks()
  for (const row of rows) {
    if (row.every(value => !value.trim())) continue
    const name = row[indexes[0]]?.trim()
    const key = name && regions.get(normalizeRegion(name))
    if (!key) throw new Error(`Wilayah tidak dikenal: ${name || '(kosong)'}.`)
    if (seen.has(key)) throw new Error(`Wilayah duplikat: ${name}.`)
    seen.add(key)
    columns.forEach(([, path], i) => {
      if (indexes[i + 1] >= row.length) throw new Error(`Kolom link tidak lengkap untuk ${name}.`)
      try {
        result[`region.${key}.${path}`] = normalizeLink(row[indexes[i + 1]])
      } catch (error) {
        throw new Error(`${name}, ${columns[i][0]}: ${error.message}`)
      }
    })
  }
  if (seen.size !== regions.size) {
    const missing = Object.entries(SIMAKRIS_DATA).filter(([key]) => !seen.has(key)).map(([, region]) => region.name)
    throw new Error(`Wilayah tidak ditemukan: ${missing.join(', ')}.`)
  }
  return result
}
