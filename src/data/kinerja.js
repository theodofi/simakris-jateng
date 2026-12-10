// Link bawaan sebelum ditimpa melalui dasbor admin. Kosong = tombol nonaktif.
export const KINERJA_PERIODS = [
  { key: 'tw1', label: 'TW 1', title: 'Triwulan 1 2026' },
  { key: 'tw2', label: 'TW 2', title: 'Triwulan 2 2026' },
  { key: 'tw3', label: 'TW 3', title: 'Triwulan 3 2026' },
  { key: 'tw4', label: 'TW 4', title: 'Triwulan 4 2026' },
  { key: 'final', label: 'Final', title: 'Final 2026' }
]

export const KINERJA_MENUS = [
  { key: 'skp', label: 'SKP Penyuluh Agama Kristen', icon: 'fa-clipboard-user' },
  { key: 'rasio', label: 'Rasio Kelompok Sasaran', icon: 'fa-chart-pie' },
  { key: 'bimkel', label: 'Bimbingan Keluarga', icon: 'fa-house-user' }
]

export const KINERJA_LINKS = {
  tw1: { skp: 'https://forms.gle/JYJwoc2YGFF8QUFZ6', rasio: 'https://forms.gle/tT4Fw4SFi2YVDsjSA', bimkel: 'https://forms.gle/pEhrGTt9mGLNeK8s6' },
  tw2: { skp: 'https://forms.gle/JtsdFrypCs2pS8AR8', rasio: 'https://forms.gle/HhEbK4ytiF8HzqJv8', bimkel: 'https://forms.gle/ym7ijU3GShn3sZ1a9' },
  tw3: { skp: 'https://forms.gle/m5N2hAwNH8RSv7d38', rasio: 'https://forms.gle/BwmeruS4ysJ2Mzkm7', bimkel: 'https://forms.gle/ppJsiCHV5UZXoNor9' },
  tw4: { skp: 'https://forms.gle/CVp63ooscHo2vgko9', rasio: 'https://forms.gle/uFVPxdrQPXUU7XyD7', bimkel: 'https://forms.gle/yosUwCUkqzT8x6RK8' },
  final: { skp: 'https://forms.gle/4snGh58YnDSoes9o9', rasio: 'https://forms.gle/CCC5dFG88jUFxfm57', bimkel: 'https://forms.gle/bVG3rZYcL8fXEYub6' }
}
