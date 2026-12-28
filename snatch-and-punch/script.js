// Runs in the head: the language is right before the first picture. The page also works without this file, in Turkish and with video buttons.
const page = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')
let saved
try { saved = localStorage.getItem('language') } catch {}
page.lang = saved || (navigator.language.startsWith('tr') ? 'tr' : 'en')

addEventListener('DOMContentLoaded', () => {
  const words = [...document.querySelectorAll('[data-en]')].map(part => {
    const name = part.tagName === 'IMG' ? 'alt' : 'aria-label'
    return { part, name, tr: part.getAttribute(name), en: part.dataset.en }
  })
  const loot = document.getElementById('loot')
  let stolen = 0
  const speak = () => {
    for (const { part, name, tr, en } of words) part.setAttribute(name, page.lang === 'tr' ? tr : en)
    document.title = page.lang === 'tr' ? 'Snatch & Punch: Yutana kadar senin değil!' : 'Snatch & Punch: It’s not yours till you swallow it!'
    if (stolen) loot.textContent = page.lang === 'tr' ? `Çaldığın lokma: ${stolen}` : `Bites you stole: ${stolen}`
  }
  speak()
  document.getElementById('language').onclick = () => {
    page.lang = page.lang === 'tr' ? 'en' : 'tr'
    try { localStorage.setItem('language', page.lang) } catch {}
    speak()
  }

  // Each video loads and plays only while it can be seen.
  const clips = [...document.querySelectorAll('.clip')], seen = new Set()
  const still = document.getElementById('still')
  let stopped = calm.matches
  const show = () => {
    still.setAttribute('aria-pressed', stopped)
    for (const clip of clips) {
      clip.controls = stopped
      if (!stopped && seen.has(clip)) clip.play().catch(() => { clip.controls = true })
      else clip.pause()
    }
  }
  const watch = new IntersectionObserver(all => {
    for (const { target, isIntersecting } of all) isIntersecting ? seen.add(target) : seen.delete(target)
    // Somebody who stopped the motion may still start one video by hand.
    if (!stopped) show()
  }, { threshold: 0.25 })
  clips.forEach(clip => watch.observe(clip))
  still.onclick = () => { stopped = !stopped; show() }
  calm.onchange = () => { stopped = calm.matches; show() }
  show()

  for (const pet of document.querySelectorAll('.pet')) pet.onclick = () => {
    if (pet.classList.contains('robbed')) return
    pet.classList.add('robbed')
    stolen++
    speak()
    setTimeout(() => pet.classList.remove('robbed'), 2200)
  }
})
