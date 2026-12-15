import { Phone } from 'lucide-react'

const lineUrl = 'https://line.me/R/ti/p/~chenli0775'

// P0：手機底部固定 CTA 只有兩個按鈕，左邊 LINE、右邊電話。
// 底部不再放「整理需求」：詢問清單在頁面內的 #inquiry-checklist，
// 手機使用者最常做的事是直接傳照片問價錢或打電話。
export function ContactDock() {
  return (
    <nav className="mobile-contact-dock" aria-label="快速聯絡" data-track-area="dock">
      <a
        className="dock-line"
        href={lineUrl}
        target="_blank"
        rel="noreferrer"
      >
        <img src={`${import.meta.env.BASE_URL}brand/icon-line.svg`} width="20" height="20" alt="" />
        <span>LINE 詢價</span>
      </a>
      <a className="dock-phone" href="tel:0983531549" aria-label="打電話 0983-531-549">
        <span className="dock-phone-label"><Phone size={17} aria-hidden="true" />打電話</span>
        <span className="dock-phone-number">0983-531-549</span>
      </a>
    </nav>
  )
}
