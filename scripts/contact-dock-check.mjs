import assert from 'node:assert/strict'

export async function checkContactDock(page, base, width, output, browser) {
  if (width !== 375) return
  const dock = page.locator('.mobile-contact-dock')
  try {
    for (const [w, h, zoom, pathname] of [
      [280, 560, 100, '/'],
      [320, 590, 100, '/'],
      [360, 610, 130, '/cases/'],
      [393, 640, 100, '/'],
      [390, 580, 200, '/services/home-cleaning/'],
      [430, 310, 100, '/services/deep-cleaning/'],
    ]) {
      const label = `${browser}/${pathname}/${w}×${h}/${zoom}%`
      await page.setViewportSize({ width: w, height: h })
      await page.goto(base + pathname)
      await page.addStyleTag({ content: `:root { font-size: ${zoom}% }` })
      await page.evaluate(() => document.fonts.ready.then(() => {}))
      assert.equal(await dock.locator('.dock-phone').getAttribute('href'), 'tel:0983531549', label)
      assert.equal(await dock.locator('.dock-line').getAttribute('href'), 'https://line.me/R/ti/p/~chenli0775', label)
      const overflow = await dock.evaluate(nav => {
        const inside = (inner, outer) => inner.left >= outer.left - 1 && inner.right <= outer.right + 1 &&
          inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1
        const viewport = { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: innerHeight }
        if (!inside(nav.getBoundingClientRect(), viewport)) return 'dock outside viewport'
        for (const a of nav.querySelectorAll('a')) {
          const box = a.getBoundingClientRect()
          if (box.height < 48 || !inside(box, viewport)) return 'button clipped or too small'
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
          if (!a.contains(hit)) return 'button obscured'
          const range = document.createRange()
          range.selectNodeContents(a.querySelector('span'))
          if ([...range.getClientRects()].some(rect => !inside(rect, box))) return 'label clipped'
        }
        const number = nav.querySelector('.dock-phone-number')
        if (!number || number.textContent !== '0983-531-549') return 'no dedicated phone number line'
        const range = document.createRange()
        range.selectNodeContents(number)
        const rects = [...range.getClientRects()]
        if (rects.length !== 1) return 'phone number wrapped'
        if (!inside(rects[0], number.closest('a').getBoundingClientRect())) return 'phone number clipped'
        return ''
      })
      assert.equal(overflow, '', label)
      if (w === 393 || zoom === 200) await page.screenshot({ path: `${output}/${browser}-dock-${w}-${zoom}.png` })
    }
  } finally {
    await page.setViewportSize({ width, height: 900 })
  }
}
