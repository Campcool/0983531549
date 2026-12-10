import assert from 'node:assert/strict'

// Runs only inside the existing isolated, externally blocked browser harness.
export async function checkVisitorJourney(page, base, width, output, browser) {
  const routes = [['home-cleaning', 'home'], ['post-renovation', 'renovation'], ['move-in-out', 'move-in'], ['kitchen-grease', 'kitchen'], ['mold-removal', 'mold'], ['deep-cleaning', 'deep']]
  for (const [slug, service] of routes) {
    const url = `${base}/services/${slug}/`
    await page.goto(url)
    const inquiry = page.locator('.service-inquiry-button')
    assert.equal(await page.locator('.service-switcher [aria-current="page"]').getAttribute('href'), `/services/${slug}/`)
    assert.equal(await page.locator('#site-navigation .nav-process').getAttribute('href'), `/#inquiry-checklist/${service}`)
    // P0：底部固定 CTA 只有 LINE 與電話兩個按鈕，不再帶入詢問清單。
    assert.equal(await page.locator('.mobile-contact-dock a').count(), 2)
    assert.equal(await page.locator('.mobile-contact-dock .dock-line').getAttribute('href'), 'https://line.me/R/ti/p/~chenli0775')
    assert.equal(await page.locator('.mobile-contact-dock .dock-phone').getAttribute('href'), 'tel:0983531549')
    assert((await inquiry.boundingBox()).height >= 48)
    await inquiry.focus()
    assert(await inquiry.evaluate(a => getComputedStyle(a).outlineWidth === '3px'))
    for (const anchor of ['service-scope', 'service-cost', 'service-prepare', 'service-faq']) {
      await page.locator(`.service-reading-nav a[href="#${anchor}"]`).click()
      await page.waitForFunction(id => document.querySelector(`#${id}`).getBoundingClientRect().top >= document.querySelector('.site-header').getBoundingClientRect().bottom, anchor)
      assert.equal(new URL(page.url()).hash, `#${anchor}`)
    }
    if (width < 1080) {
      // P0：手機底部 CTA 不再帶入詢問清單，改點服務頁本身的詢問按鈕。
      await page.locator('.service-inquiry-button').click()
    } else {
      await page.locator('#site-navigation .nav-process').click()
    }
    await page.waitForURL(`**/#inquiry-checklist/${service}`)
    await page.waitForFunction(v => document.querySelector('.inquiry-form select')?.value === v, service)
    // P0：地區是已填草稿，換服務後仍保留，不再要求清空。
    assert(['', '龜山'].includes(await page.getByRole('combobox', {name:'服務地區',exact:true}).inputValue()))
    assert(await page.locator('#inquiry-checklist').evaluate(s => s.getBoundingClientRect().top >= document.querySelector('.site-header').getBoundingClientRect().bottom))
    await page.goto(url)
    await page.locator('.service-detail-footer a[href="/#existing-booking"]').click()
    await page.waitForURL('**/#existing-booking')
    assert(await page.locator('#existing-booking').isVisible())
    assert.match(await page.locator('#existing-booking').innerText(), /原本的 LINE 對話/)
  }
  // Album state must reach both shared entry points and clear when the album closes.
  await page.goto(base + '/cases/#floor-waxing')
  await page.waitForFunction(() => document.querySelector('#site-navigation .nav-process').getAttribute('href').includes('#inquiry-checklist/waxing'))
  assert.equal(await page.locator('#site-navigation .nav-process').getAttribute('href'), '/#inquiry-checklist/waxing')
  if (width < 1080) {
    // P0：手機底部 CTA 不再帶入詢問清單，改從選單進詢價預約。
    await page.getByRole('button', { name: '選單 +' }).click()
    await page.locator('#site-navigation .nav-process').click()
  }
  else await page.locator('#site-navigation .nav-process').click()
  await page.waitForURL('**/#inquiry-checklist/waxing')
  await page.waitForFunction(() => document.querySelector('.inquiry-form select')?.value === 'waxing')
  await page.goto(base + '/cases/#floor-waxing')
  await page.locator('#floor-waxing .album-drawer-trigger').click()
  assert.equal(await page.locator('#site-navigation .nav-process').getAttribute('href'), '/#inquiry-checklist')
  await page.goto(base + '/cases/#scale-removal')
  await page.waitForFunction(() => document.querySelector('#site-navigation .nav-process').getAttribute('href').includes('#inquiry-checklist/home'))

  // Exact narrow/transition widths, long-font reading and screenshot evidence.
  if (width === 375) {
    for (const size of [320, 390, 759, 760, 1079, 1080]) {
      await page.setViewportSize({width:size,height:900})
      await page.goto(base + '/services/post-renovation/')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      assert(await page.locator('.service-breadcrumb').evaluate(e => e.getBoundingClientRect().top >= document.querySelector('.site-header').getBoundingClientRect().bottom))
      const image = page.locator('.service-hero-photo img')
      await image.scrollIntoViewIfNeeded(); await image.evaluate(i => i.decode())
      assert.equal(await image.evaluate(i => getComputedStyle(i).objectFit), 'contain')
      for (const link of await page.locator('.service-reading-nav a').all()) assert((await link.boundingBox()).height >= 48)
      if ([320,390,760,1080].includes(size)) await page.screenshot({path:`${output}/${browser}-${size}-visitor-service.png`, fullPage:true})
    }
    await page.setViewportSize({width:390,height:900})
    await page.goto(base + '/services/move-in-out/')
    await page.addStyleTag({content:':root{font-size:200%}'})
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '200% reading must not overflow')
    await page.screenshot({path:`${output}/${browser}-390-service-large-font.png`, fullPage:true})
    await page.setViewportSize({width,height:900})
  }
  await page.goto(base + '/')
  assert.equal(await page.locator('.service-guide').count(), 6)
  for (const guide of await page.locator('.service-guide').all()) {
    assert(await guide.locator('h3').innerText())
    assert(await guide.locator('p').innerText())
    assert((await guide.getByRole('link').boundingBox()).height >= 48)
  }
  await page.locator('.service-guide').nth(1).getByRole('link').click()
  await page.waitForURL('**/services/post-renovation/')
  await page.screenshot({path:`${output}/${browser}-${width}-visitor-service-opening.png`})
  // Native anchors, service links, copy explanation and follow-up remain readable without JS.
  const context = await page.context().browser().newContext({javaScriptEnabled:false,viewport:{width,height:900}})
  const raw = await context.newPage()
  await raw.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort())
  for (const [slug, service] of routes) {
    await raw.goto(`${base}/services/${slug}/`)
    assert.equal(await raw.locator('.service-reading-nav a').count(), 4)
    assert.equal(await raw.locator('.service-inquiry-button').getAttribute('href'), `/#inquiry-checklist/${service}`)
    await raw.locator('.service-reading-nav a[href="#service-cost"]').click()
    await waitForReadingPosition(raw, '#service-cost')
    console.log(`${browser}/${width}/${slug}: no-JS cost anchor settled`)
    assert(await raw.locator('#service-cost h2').isVisible())
    // Follow the adjacent action after reading cost; separately test the opening CTA
    // on a fresh document, without competing offscreen smooth-scroll operations.
    await raw.locator('#service-cost .context-link').click()
    await raw.waitForURL(`**/#inquiry-checklist/${service}`)
    assert.equal(await raw.locator('.inquiry-form').count(), 0)
    assert(await raw.locator('.inquiry-fallback').isVisible())
    assert.match(await raw.locator('.inquiry-fallback a').getAttribute('href'), /chenli0775/)
    await raw.goto(`${base}/services/${slug}/`)
    await raw.locator('.service-inquiry-button').focus(); await raw.keyboard.press('Enter')
    await raw.waitForURL(`**/#inquiry-checklist/${service}`)
    assert(await raw.locator('.inquiry-fallback').isVisible())
  }
  await context.close()
}


async function waitForReadingPosition(page, selector) {
  // Observe the native smooth-scroll end rather than racing its next animation frame.
  // This does not change motion preferences, force a click or mutate the document.
  let previous = null
  for (let attempt = 0; attempt < 60; attempt++) {
    const position = await page.locator(selector).evaluate(e => ({
      top:e.getBoundingClientRect().top,
      clearance:document.querySelector('.site-header').getBoundingClientRect().bottom,
    }))
    if (previous !== null && Math.abs(position.top - previous) < .25 && position.top >= position.clearance && position.top < position.clearance + 80) return
    previous = position.top
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error(`Native reading anchor did not settle below the header: ${selector}`)
}
