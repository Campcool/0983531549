import React from 'react'
import { createRoot } from 'react-dom/client'
import { ClipboardList } from 'lucide-react'
import { SiteHeader } from './SiteHeader.jsx'
import { ContactDock } from './ContactDock.jsx'
import { InquiryLink } from './InquiryLink.jsx'
import { useClickTracking } from './analytics.js'
import { servicePages } from './service-content.js'
import './style.css'
import './service-pages.css'

export function ServiceApp({ slug }) {
  useClickTracking()
  const service = servicePages.find(item => item.slug === slug)
  if (!service) throw new Error('Unknown service page')
  return <div id="top" className="site-shell">
    <a className="skip-link" href="#main-content">跳到主要內容</a>
    <SiteHeader currentPage="service" service={service.service} />
    <main id="main-content" tabIndex={-1} className="service-detail-page">
      <nav className="service-breadcrumb" aria-label="麵包屑"><a href="/">潔淨坊</a><span>／</span><span aria-current="page">{service.name}</span></nav>
      <nav className="service-switcher" aria-label="選擇清潔服務">
        {servicePages.map(item => <a key={item.slug} href={`/services/${item.slug}/`} aria-current={item.slug === slug ? 'page' : undefined}>{item.name}</a>)}
      </nav>
      <header className="service-detail-hero" data-track-area="service_hero">
        <div className="service-hero-content">
          <p className="service-location">林口・龜山為主要服務區</p>
          <h1>{service.name}</h1>
          <p>{service.intro}</p>
          <div className="service-detail-actions">
            <InquiryLink service={service.service} className="button primary service-inquiry-button">
              整理這項清潔需求<span className="service-inquiry-icon" aria-hidden="true"><ClipboardList size={20} /></span>
            </InquiryLink>
            <a className="context-link" href={`/cases/#${service.album}`}>查看{service.name}實拍</a>
          </div>
          <p className="service-action-note">先整理、再複製到 LINE，貼上並附照片後自行傳送。</p>
        </div>
        <figure className="service-hero-photo">
          <a href={`/cases/#${service.album}`}><img src={`/cases/${service.image}`} alt={`${service.name}案場實拍，點開完整相簿`} width="720" height="450" /></a>
          <figcaption>實際施作照片；點開相簿查看完整現場與處理範圍。</figcaption>
        </figure>
      </header>
      <nav className="service-reading-nav" aria-label="本頁閱讀導航">
        <a href="#service-scope">清潔範圍</a><a href="#service-cost">費用評估</a><a href="#service-prepare">詢問準備</a><a href="#service-faq">常見問題</a>
      </nav>
      <div className="service-detail-columns">
        <div>
          <section id="service-scope"><h2>先確認哪些清潔範圍</h2><ul>{service.scope.map(text => <li key={text}>{text}</li>)}</ul></section>
          <section id="service-cost" data-track-area="service_cost"><h2>費用怎麼評估</h2><p>{service.cost}</p>{service.priceRef ? <p className="service-price-ref">{service.priceRef}</p> : null}<InquiryLink service={service.service}>整理{service.name}估價需求</InquiryLink></section>
          <section id="service-faq"><h2>常見問題</h2>{service.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
        </div>
        <aside id="service-prepare" className="service-preparation">
          <h2>詢問前準備這些資料</h2><ul>{service.preparation.map(text => <li key={text}>{text}</li>)}</ul>
          <p>不確定的地方可以留白，先說明最在意的清潔位置。</p>
          <InquiryLink service={service.service}>前往詢問清單</InquiryLink>
        </aside>
      </div>
      <section className="service-arrangement" data-track-area="service_contact"><h2>服務地區與安排方式</h2><p><a href="/areas/linkou/">林口到府清潔</a> ｜ <a href="/areas/guishan/">龜山到府清潔</a></p><p>潔淨坊在林口、龜山提供在地服務，到府範圍涵蓋台北市、新北市及桃園市。傳照片、確認範圍與費用，再協調日期及到府安排。</p><p>透過 LINE 開始詢問後，請自行傳送照片及需求，收到回覆再確認預約。</p><div className="service-detail-actions"><InquiryLink service={service.service}>整理詢問需求</InquiryLink><a className="button line-primary" href="https://line.me/R/ti/p/~chenli0775" target="_blank" rel="noreferrer">LINE 傳照片詢問</a><a className="context-link" href="tel:0983531549">0983-531-549</a></div></section>
      <nav className="service-related" aria-label="其他清潔服務"><h2>其他清潔需求</h2>{servicePages.filter(item => item.slug !== slug).map(item => <a key={item.slug} href={`/services/${item.slug}/`}>{item.name}</a>)}<a href="/cases/">完整案場相簿</a></nav>
    </main>
    <footer className="service-detail-footer"><p>潔淨坊清潔工作室｜新北市林口區仁愛路二段190號</p><a href="/#existing-booking">已安排服務的後續聯絡</a><a href="/">回首頁</a></footer>
    <ContactDock service={service.service} />
  </div>
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('root')
  createRoot(root).render(<ServiceApp slug={root.dataset.service} />)
}
