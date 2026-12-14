export type LocalFoodStore = {
  rowNumber: number
  yearMonth: string
  province: string
  district: string
  name: string
  address: string
  phone: string
  registrationDate: string
  roadAddress: string
  zipCode: string
}

const getText = (parent: ParentNode, tagName: string) =>
  parent.querySelector(tagName)?.textContent?.trim() ?? ''

const parseRow = (row: Element): LocalFoodStore => ({
  rowNumber: Number(getText(row, 'ROW_NUM')),
  yearMonth: getText(row, 'YM'),
  province: getText(row, 'CTPRVN'),
  district: getText(row, 'SIGUN'),
  name: getText(row, 'STR_NM'),
  address: getText(row, 'ADRES'),
  phone: getText(row, 'TLPHON_NO'),
  registrationDate: getText(row, 'REBRL_DE'),
  roadAddress: getText(row, 'RDNMADR'),
  zipCode: getText(row, 'NW_ZIP'),
})

export const fetchLocalFoodStores = async (signal?: AbortSignal) => {
  const apiKey = import.meta.env.VITE_MAFRA_API_KEY
  if (!apiKey) {
    throw new Error('VITE_MAFRA_API_KEY 환경변수를 설정해 주세요.')
  }

  const params = new URLSearchParams({ KEY: apiKey })
  const response = await fetch(`/api/mafra?${params}`, { signal })

  if (!response.ok) {
    throw new Error(`로컬푸드 직매장 조회 실패 (${response.status})`)
  }

  const xml = await response.text()
  const document = new DOMParser().parseFromString(xml, 'application/xml')

  if (document.querySelector('parsererror')) {
    throw new Error('로컬푸드 직매장 응답을 해석하지 못했습니다.')
  }

  const resultCode = getText(document, 'code')
  if (resultCode !== 'INFO-000') {
    throw new Error(getText(document, 'message') || '로컬푸드 직매장 조회에 실패했습니다.')
  }

  return Array.from(document.querySelectorAll('row')).map(parseRow)
}
