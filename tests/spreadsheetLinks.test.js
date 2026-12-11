import test from 'node:test'
import assert from 'node:assert/strict'
import { SIMAKRIS_DATA } from '../src/data/regions.js'
import { emptySpreadsheetLinks, parseSpreadsheetLinks, SPREADSHEET_IDS } from '../src/data/spreadsheetLinks.js'

const header = ['No', 'Kab/Kota', 'Gereja-Rohaniwan', 'Gereja Ramah Anak', 'Gereja Ramah Disabilitas', 'Objek Budaya', 'Sanggar Budaya', 'Guru PAK', 'Mapping Guru PAK - Sekolah', 'Bimwin', 'Bimkel']
const csvRow = values => values.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')
const regionRows = () => Object.values(SIMAKRIS_DATA).map((region, index) =>
  [index + 1, region.name, 'https://example.com/gereja', '', '', '', '', '', '', '', '']
)
const csv = rows => [csvRow(header), ...rows.map(csvRow)].join('\r\n')

test('maps spreadsheet columns to the correct regional links, including empty cells', () => {
  const rows = regionRows()
  rows[0] = [1, 'Kabupaten Banjarnegara', 'https://example.com/gereja', 'https://example.com/anak',
    'https://example.com/disabilitas', 'https://example.com/objek', 'https://example.com/sanggar',
    'https://example.com/guru', 'https://example.com/mapping?note=a,b',
    'https://example.com/bimwin', 'https://example.com/bimkel']
  const result = parseSpreadsheetLinks(csv(rows))
  assert.equal(SPREADSHEET_IDS.size, Object.keys(SIMAKRIS_DATA).length * 9)
  assert.equal(result['region.kab-banjarnegara.rumahIbadah.gereja'], 'https://example.com/gereja')
  assert.equal(result['region.kab-banjarnegara.rumahIbadah.ramahAnak'], 'https://example.com/anak')
  assert.equal(result['region.kab-banjarnegara.rumahIbadah.disabilitas'], 'https://example.com/disabilitas')
  assert.equal(result['region.kab-banjarnegara.obkk.objekBudaya'], 'https://example.com/objek')
  assert.equal(result['region.kab-banjarnegara.obkk.sanggarBudaya'], 'https://example.com/sanggar')
  assert.equal(result['region.kab-banjarnegara.pendidikan.guruPak'], 'https://example.com/guru')
  assert.equal(result['region.kab-banjarnegara.pendidikan.mappingSekolah'], 'https://example.com/mapping?note=a,b')
  assert.equal(result['region.kab-banjarnegara.bimwin.bimwin'], 'https://example.com/bimwin')
  assert.equal(result['region.kab-banjarnegara.bimwin.bimkel'], 'https://example.com/bimkel')
  assert.equal(result['region.kab-banyumas.rumahIbadah.ramahAnak'], '')
  assert.equal(result['region.kab-banyumas.bimwin.bimwin'], '')
  assert.equal(result['region.kab-banyumas.bimwin.bimkel'], '')
  assert.equal(Object.keys(emptySpreadsheetLinks()).length, SPREADSHEET_IDS.size)
})

test('rejects incomplete or ambiguous data rather than applying a partial update', () => {
  const rows = regionRows()
  assert.throws(() => parseSpreadsheetLinks(csv(rows.slice(1))), /Wilayah tidak ditemukan/)
  assert.throws(() => parseSpreadsheetLinks(csv([...rows, rows[0]])), /Wilayah duplikat/)
  assert.throws(() => parseSpreadsheetLinks(csv(rows).replace('Kab/Kota', 'Wilayah')), /Kolom "Kab\/Kota"/)
  assert.throws(() => parseSpreadsheetLinks(csv(rows).replace('"Bimwin"', '"Lainnya"')), /Kolom "Bimwin"/)
  assert.throws(() => parseSpreadsheetLinks(csv(rows).replace('"Bimkel"', '"Lainnya"')), /Kolom "Bimkel"/)
  rows[0][2] = 'javascript:alert(1)'
  assert.throws(() => parseSpreadsheetLinks(csv(rows)), /Banjarnegara, Gereja-Rohaniwan/)
  assert.throws(() => parseSpreadsheetLinks('"unterminated'), /CSV tidak lengkap/)
})
