import React from 'react'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { track } from './analytics.js'
import { hashServiceSegment, inquiryServices, serviceFromLocation, serviceLabel, validService } from './inquiry.js'

const lineAccountUrl = 'https://line.me/R/ti/p/~chenli0775'
const draftKey = 'jjf-inquiry-draft-v1'

// P0：詢問流程只有 3 個問題（哪種清潔、哪一區／幾坪、希望哪天）。
// 「特別想處理的位置」只是選填補充，收在摺疊區裡，不算第 4 個問題。
// 草稿只存在這台裝置的 sessionStorage（關閉分頁就清除），
// 絕不放進網址、不寫進追蹤事件、不傳送給任何人。
// 服務預選仍走 hash（#inquiry-checklist/<service>），本站不再產生 ?service=。
function readDraft() {
  try {
    const raw = window.sessionStorage.getItem(draftKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function InquiryChecklist() {
  const [ready, setReady] = React.useState(false)
  const [hydrated, setHydrated] = React.useState(false)
  const [service, setService] = React.useState('')
  const [area, setArea] = React.useState('')
  const [space, setSpace] = React.useState('')
  const [date, setDate] = React.useState('')
  const [note, setNote] = React.useState('')
  const [status, setStatus] = React.useState('')
  const [feedback, setFeedback] = React.useState('ready')
  const copyPending = React.useRef(false)
  const [copying, setCopying] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const box = React.useRef(null)
  const version = React.useRef(0)
  const heading = React.useRef(null)
  const focusStart = () => {
    heading.current?.focus({ preventScroll: true })
    document
      .getElementById('inquiry-checklist')
      ?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  React.useEffect(() => {
    const draft = readDraft()
    if (draft) {
      if (typeof draft.area === 'string') setArea(draft.area)
      if (typeof draft.space === 'string') setSpace(draft.space)
      if (typeof draft.date === 'string') setDate(draft.date)
      if (typeof draft.note === 'string') setNote(draft.note)
    }
    // 服務預選：網址明確帶的服務（即使是無效段）優先於草稿；
    // 只有網址完全沒有指定服務時，才還原草稿的 service。
    // 這樣 #inquiry-checklist/unrecognised 不會被舊草稿預選成 renovation，
    // 而 #inquiry-checklist（無段）重新整理後仍會還原草稿。
    const hashService = hashServiceSegment(window.location)
    const queryService = new URLSearchParams(window.location.search).get('service')
    const hasExplicitService = hashService !== null || queryService !== null
    const fromLocation = serviceFromLocation(window.location)
    setService(fromLocation || (hasExplicitService ? '' : validService(draft?.service || '')))
    // 同頁只換 hash 不會重新掛載（例如從首頁直接跳到
    // #inquiry-checklist/unrecognised），所以也要監聽 hashchange：
    // hash 明確帶服務段時就按網址重設服務（無效段 → 空白），
    // 沒有服務段時不動（保留目前已選的服務與草稿）。
    const syncServiceFromHash = () => {
      if (hashServiceSegment(window.location) === null) return
      setService(serviceFromLocation(window.location))
    }
    window.addEventListener('hashchange', syncServiceFromHash)
    setHydrated(true)
    setReady(true)
    const frame =
      window.location.hash.startsWith('#inquiry-checklist') ? requestAnimationFrame(focusStart) : null
    const choose = (event) => {
      if (event.detail) setService(validService(event.detail))
      version.current++
      setCopied(false)
      setFeedback(copyPending.current ? 'changed' : 'ready')
      setStatus(copyPending.current
        ? '內容已修改，請等本次複製結束後，重新複製最新清單。'
        : event.detail ? `已選擇${serviceLabel(event.detail)}，其他已填內容保留。` : '')
      focusStart()
    }
    window.addEventListener('inquiry:choose', choose)
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      window.removeEventListener('inquiry:choose', choose)
      window.removeEventListener('hashchange', syncServiceFromHash)
    }
  }, [])
  // 草稿只在填寫後寫入 sessionStorage；重新整理會還原，關閉分頁就清除。
  React.useEffect(() => {
    if (!hydrated) return
    try {
      window.sessionStorage.setItem(draftKey, JSON.stringify({ service, area, space, date, note }))
    } catch {
      // 瀏覽器不允許存取 storage 時，詢問流程照常運作，只是不保留草稿。
    }
  }, [hydrated, service, area, space, date, note])
  const update = (setter) => (event) => {
    setter(event.target.value)
    version.current++
    setCopied(false)
    setFeedback(copyPending.current ? 'changed' : 'ready')
    setStatus(copyPending.current ? '內容已修改，請等本次複製結束後，重新複製最新清單。' : '')
  }
  const clearDraft = () => {
    try {
      window.sessionStorage.removeItem(draftKey)
    } catch {
      // 忽略 storage 存取失敗，畫面上的欄位仍會清空。
    }
    setService('')
    setArea('')
    setSpace('')
    setDate('')
    setNote('')
    setCopied(false)
    setFeedback('ready')
    setStatus('已清除已填內容，可以重新填寫。')
  }
  const message = `您好，我想詢問${serviceLabel(service)}。\n地區：${area || '待確認'}\n坪數／空間：${space.trim() || '待補充'}\n希望日期：${date.trim() || '可再討論'}\n${note.trim() ? `補充：${note.trim()}\n` : ''}我會附上空間全景與髒污近照，請協助確認清潔範圍、費用與可安排時間。`
  // 直接帶著文字跳 LINE（line.me/R/msg/text/?…），不用複製貼上。
  // 官方帳號連結另外保留，萬一分享畫面找不到帳號時可以直接開。
  const lineShareUrl = `https://line.me/R/msg/text/?${encodeURIComponent(message)}`
  async function copy() {
    if (copyPending.current) return
    copyPending.current = true
    setCopying(true)
    setCopied(false)
    setFeedback('pending')
    setStatus('正在複製詢問清單，尚未送出需求。')
    const revision = version.current
    let outcome = 'selected_fallback'
    try {
      await navigator.clipboard.writeText(message)
      outcome = 'copied'
      if (revision === version.current) {
        setCopied(true)
        setFeedback('copied')
        setStatus('清單已複製。下一步：開啟 LINE 官方帳號，貼上後附照片傳送。')
      } else {
        outcome = 'changed_during_copy'
        setFeedback('changed')
        setStatus('內容已修改，請重新複製最新清單。')
      }
    } catch {
      if (revision === version.current) {
        box.current?.focus()
        box.current?.select()
        setFeedback('manual')
        setStatus('無法自動複製，已選取文字。請長按或手動複製，再到 LINE 貼上。需求尚未送出。')
      } else {
        // A late rejection belongs to the old draft: do not select new text or
        // take focus from the field / service entry the customer is using.
        outcome = 'changed_during_copy'
        setFeedback('changed')
        setStatus('內容已修改，請重新複製最新清單。')
      }
    } finally {
      copyPending.current = false
      setCopying(false)
    }
    track('inquiry_checklist_copy', { method: 'clipboard', outcome, area: 'checklist' })
  }
  return (
    <div className="inquiry-checklist" data-track-area="checklist">
      <div className="inquiry-intro">
        <h2 ref={heading} tabIndex={-1}>
          把需求整理好，
          <br />
          詢問就更輕鬆。
        </h2>
        <p>只要回答 3 個問題，其他不確定的地方可以留白。</p>
        <ol className="inquiry-path" aria-label="詢問步驟">
          <li>回答 3 個問題</li>
          <li>點「LINE 傳照片問價錢」</li>
          <li>在 LINE 附照片傳送</li>
        </ol>
        <p className="inquiry-privacy">
          填的內容只存在這台裝置的瀏覽器裡，關閉分頁後清除，不會放進網址，也不會傳送給任何人。傳送後，還需與潔淨坊確認費用與日期，才算完成預約。
        </p>
        <a className="context-link" href="tel:0983531549">
          想直接說明？撥打 0983-531-549 <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
      {ready ? (
        <form className="inquiry-form" onSubmit={(event) => event.preventDefault()}>
          <div className="checklist-fields">
            <label>
              問題 1：哪種清潔？
              <select value={service} onChange={update(setService)} aria-label="清潔需求">
                <option value="">還不確定，想先詢問</option>
                {inquiryServices.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              問題 2：哪一區／幾坪？
              <select value={area} onChange={update(setArea)} aria-label="服務地區">
                <option value="">請選擇／稍後補充</option>
                {['林口', '龜山', '基隆', '台北', '新北', '桃園', '其他地區，先詢問'].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              坪數／空間（選填）
              <input
                value={space}
                onChange={update(setSpace)}
                maxLength={120}
                placeholder="例如：兩房一廳，或約 20 坪"
              />
            </label>
            <label>
              問題 3：希望日期（選填）
              <input
                value={date}
                onChange={update(setDate)}
                maxLength={80}
                placeholder="例如：下週平日，可再討論"
              />
            </label>
          </div>
          <details className="inquiry-extra">
            <summary>
              補充說明 <span>選填</span>
            </summary>
            <label>
              特別想處理的位置（選填）
              <textarea
                value={note}
                onChange={update(setNote)}
                rows={3}
                maxLength={600}
                placeholder="例如：廚房油垢、浴室水垢；照片稍後在 LINE 附上"
              />
            </label>
          </details>
          <label className="message-label">
            確認要帶到 LINE 的內容
            <textarea className="inquiry-message" ref={box} value={message} readOnly rows={7} />
          </label>
          <div className="checklist-actions">
            <a
              className="button line-primary"
              href={lineShareUrl}
              target="_blank"
              rel="noreferrer"
            >
              LINE 傳照片問價錢 <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a
              className="button secondary"
              href={lineAccountUrl}
              target="_blank"
              rel="noreferrer"
            >
              開啟 LINE 官方帳號 <ArrowRight size={18} aria-hidden="true" />
            </a>
            <button className="button primary" type="button" onClick={copy} disabled={copying} aria-busy={copying}>
              {copied ? (
                <Check size={18} aria-hidden="true" />
              ) : (
                <Copy size={18} aria-hidden="true" />
              )}
              {copying ? '複製中…' : copied ? '已複製，可再次複製' : feedback === 'manual' ? '重試複製清單' : feedback === 'changed' ? '重新複製最新清單' : '複製詢問清單'}
            </button>
            <button className="context-link" type="button" onClick={clearDraft}>
              重新填寫，清除已填內容
            </button>
          </div>
          <p className="inquiry-status" role="status" aria-atomic="true" data-state={feedback}>
            {status || '點「LINE 傳照片問價錢」，文字會直接帶進 LINE，附照片後按傳送。也可以先複製文字備用。'}
          </p>
        </form>
      ) : (
        <div className="inquiry-fallback">
          <p>可以直接在 LINE 告訴我們：清潔需求、行政區、空間大小與希望日期，再附上現場照片。</p>
          <a
            className="button line-primary"
            href={lineAccountUrl}
            target="_blank"
            rel="noreferrer"
          >
            直接用 LINE 詢問
          </a>
        </div>
      )}
    </div>
  )
}
