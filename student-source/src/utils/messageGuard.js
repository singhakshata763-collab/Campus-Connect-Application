const NUM = String.raw`(?:\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine)\b)`
const FILL = String.raw`(?:[\s\-.,()+_*/|]|\b(?:double|triple|and)\b)*`
const RULES = [
  ['email address', String.raw`@|[\[({]\s*at\s*[\])}]|\b(?:gmail|g-mail|yahoo|yaha+|hotmail|outlook|rediffmail|protonmail|icloud)\b`],
  ['website or domain', String.raw`https?://|www\.|\.(?:com|in|org|net|edu|co|io)\b|\bdot\s*(?:com|in|org|net|edu|co|io)\b`],
  ['contact number', NUM + '(?:' + FILL + NUM + '){4,}'],
]

export function findContactInfo(text) {
  const clean = (text || '').normalize('NFKC').replace(/[\u200b-\u200f\u2060\ufeff]/g, '')
  const found = []
  for (const [label, pattern] of RULES) {
    for (const m of clean.matchAll(new RegExp(pattern, 'gi'))) found.push([label, m[0].trim()])
  }
  return found
}

export function contactWarning(text) {
  const found = findContactInfo(text)
  if (!found.length) return ''
  return 'Please remove: ' + found.map(([l, t]) => `${l} "${t}"`).join(', ')
}

const CASUAL = { u: 'you', ur: 'your', pls: 'please', plz: 'please', thx: 'thank you',
  wanna: 'want to', gonna: 'going to', gimme: 'give me', hii: 'hi' }

export function tidy(text) {
  return (text || '')
    .replace(/\b(u|ur|pls|plz|thx|wanna|gonna|gimme|hii)\b/gi, (w) => CASUAL[w.toLowerCase()])
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\bi\b/g, 'I')
    .replace(/(^|[.!?]\s+|\n)([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .trim()
}

export async function fixGrammar(text) {
  const res = await fetch('https://api.languagetool.org/v2/check', {
    method: 'POST',
    body: new URLSearchParams({ text, language: 'en-US', level: 'picky' }),
  })
  if (!res.ok) throw new Error('Grammar service error ' + res.status)
  const data = await res.json()
  let out = text
  for (const m of data.matches.slice().reverse()) {
    if (m.replacements.length) {
      out = out.slice(0, m.offset) + m.replacements[0].value + out.slice(m.offset + m.length)
    }
  }
  return tidy(out)
}