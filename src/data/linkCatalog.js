import { SIMAKRIS_DATA } from './regions.js'
import { KINERJA_LINKS, KINERJA_MENUS, KINERJA_PERIODS } from './kinerja.js'

export const REGION_LINK_GROUPS = [
  { key: 'obkk', label: 'Data OBKK', fields: [
    { key: 'objekBudaya', label: 'Data Objek Budaya' },
    { key: 'sanggarBudaya', label: 'Data Sanggar Budaya' }
  ] },
  { key: 'rumahIbadah', label: 'Data Rumah Ibadah', fields: [
    { key: 'gereja', label: 'Data Gereja dan Rohaniwan Kristen' },
    { key: 'ramahAnak', label: 'Data Gereja Ramah Anak' },
    { key: 'disabilitas', label: 'Data Gereja Ramah Disabilitas' }
  ] },
  { key: 'pendidikan', label: 'Data Pendidikan', fields: [
    { key: 'guruPak', label: 'Data Guru PAK' },
    { key: 'mappingSekolah', label: 'Data Mapping Sekolah dan Guru PAK' }
  ] },
  { key: 'bimwin', label: 'Data Bimwin dan Bimkel', fields: [
    { key: 'bimwin', label: 'Data Bimwin' },
    { key: 'bimkel', label: 'Data Bimkel' }
  ] }
]

export const LINK_CATALOG = [
  ...Object.entries(SIMAKRIS_DATA).flatMap(([regionKey, region]) =>
    REGION_LINK_GROUPS.flatMap(group => group.fields.map(field => ({
      id: `region.${regionKey}.${group.key}.${field.key}`,
      type: 'region',
      section: regionKey,
      group: group.label,
      label: field.label,
      path: [regionKey, group.key, field.key],
      defaultUrl: region[group.key]?.[field.key] ?? ''
    })))
  ),
  ...KINERJA_PERIODS.flatMap(period => KINERJA_MENUS.map(menu => ({
    id: `kinerja.${period.key}.${menu.key}`,
    type: 'kinerja',
    section: period.key,
    group: period.title,
    label: menu.label,
    path: [period.key, menu.key],
    defaultUrl: KINERJA_LINKS[period.key][menu.key]
  })))
]

export function normalizeLink(value) {
  const url = value.trim()
  if (!url) return ''
  if (url.length > 2048) throw new Error('Link maksimal 2048 karakter.')
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    throw new Error('Masukkan URL HTTPS yang lengkap dan valid.')
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password || /\s/.test(url)) {
    throw new Error('Gunakan link https:// tanpa spasi atau informasi login.')
  }
  return url
}

export function resolveLinks(overrides = {}) {
  const regions = structuredClone(SIMAKRIS_DATA)
  const kinerja = structuredClone(KINERJA_LINKS)
  for (const entry of LINK_CATALOG) {
    if (!Object.hasOwn(overrides, entry.id)) continue
    const url = normalizeLink(overrides[entry.id])
    let target = entry.type === 'region' ? regions : kinerja
    for (const key of entry.path.slice(0, -1)) {
      target[key] ??= {}
      target = target[key]
    }
    target[entry.path.at(-1)] = url
  }
  return { regions, kinerja }
}
