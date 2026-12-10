// Public service identifiers only. Customer input never belongs in a URL or event.
export const inquiryServices = [
  ['home', '居家清潔'],
  ['move-in', '退租入住'],
  ['moving', '搬家前後清潔'],
  ['deep', '大掃除'],
  ['renovation', '裝潢清潔'],
  ['kitchen', '廚房重油汙'],
  ['commercial-kitchen', '商業廚房清潔'],
  ['bathroom', '衛浴清潔'],
  ['local', '局部加強清潔'],
  ['waxing', '洗地打蠟'],
  ['awning', '洗雨棚'],
  ['wood-floor', '木地板清潔'],
  ['mold', '除霉'],
  ['adhesive', '地板除膠'],
  ['paint', '油漆清潔'],
  ['clearance', '垃圾清運'],
  ['special', '特殊清潔'],
  ['fire', '火燒屋'],
  ['restoration', '燒炭案件處理復原'],
]

export const validService = (value) => (inquiryServices.some(([id]) => id === value) ? value : '')
export const serviceLabel = (value) =>
  inquiryServices.find(([id]) => id === value)?.[1] || '尚未確定的清潔需求'
export const inquiryHref = (service = '') =>
  `${import.meta.env.BASE_URL}#inquiry-checklist${validService(service) ? `/${service}` : ''}`

// 讀取點：hash 片段帶 service（fragment 不產生獨立索引網址）。
// 另保留舊 ?service= 只讀相容（舊 LINE／分享連結仍可預選），但本站不再產生它。
export const serviceFromLocation = (location) => {
  const fromHash = validService(location.hash.replace('#inquiry-checklist/', '').replace('#inquiry-checklist', ''))
  if (fromHash) return fromHash
  return validService(new URLSearchParams(location.search).get('service'))
}

// 區分「hash 明確帶了一個服務段」和「hash 完全沒有帶服務段」：
// '#inquiry-checklist' -> null（沒有段），'#inquiry-checklist/' -> null，
// '#inquiry-checklist/renovation' -> 'renovation'，
// '#inquiry-checklist/unrecognised' -> 'unrecognised'（無效段也算有指定，
// 呼叫端應視為明確指定、不要 fallback 到草稿）。
// 其他 hash（非詢問清單）一律回傳 null。
export const hashServiceSegment = (location) => {
  const hash = location.hash || ''
  if (!hash.startsWith('#inquiry-checklist')) return null
  const segment = hash.slice('#inquiry-checklist'.length).replace(/^\//, '')
  return segment ? segment : null
}

export const albumServices = {
  'general-cleaning': 'renovation',
  'garbage-clearance': 'clearance',
  'mold-removal': 'mold',
  'paint-cleaning': 'paint',
  'grease-kitchen': 'kitchen',
  'awning-cleaning': 'awning',
  'floor-adhesive-removal': 'adhesive',
  'wood-floor-cleaning': 'wood-floor',
  'floor-waxing': 'waxing',
  'general-home-cleaning': 'home',
  'move-in-cleaning': 'move-in',
  'commercial-kitchen': 'commercial-kitchen',
}
