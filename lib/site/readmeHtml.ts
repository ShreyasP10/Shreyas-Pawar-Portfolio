/**
 * Small allowlist sanitiser for the HTML GitHub returns for a repository
 * readme. The input has already been sanitised by GitHub; this is the second
 * line, so a compromised or unexpected response still cannot inject markup.
 *
 * Images are parked in `data-src` so a readme contacts no third party until
 * the visitor asks for the pictures.
 */

const ALLOWED_TAGS = new Set([
  'a', 'abbr', 'article', 'b', 'blockquote', 'br', 'caption', 'code', 'dd', 'del', 'details', 'div',
  'dl', 'dt', 'em', 'figcaption', 'figure', 'g-emoji', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i',
  'img', 'input', 'ins', 'kbd', 'li', 'mark', 'ol', 'p', 'pre', 'q', 's', 'samp', 'section', 'small',
  'span', 'strike', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead',
  'tr', 'tt', 'u', 'ul', 'var',
])
const DROP_WITH_CONTENT = new Set([
  'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'form', 'noscript',
  'template', 'svg', 'math', 'textarea', 'select', 'title',
])
const VOID_TAGS = new Set(['br', 'hr', 'img', 'input'])
const GLOBAL_ATTRS = new Set(['id', 'class', 'title', 'dir', 'lang', 'align', 'aria-hidden', 'aria-label'])
const TAG_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'name']),
  img: new Set(['src', 'alt', 'width', 'height']),
  td: new Set(['colspan', 'rowspan']),
  th: new Set(['colspan', 'rowspan', 'scope']),
  ol: new Set(['start', 'type']),
  details: new Set(['open']),
  input: new Set(['type', 'checked', 'disabled']),
  'g-emoji': new Set(['alias']),
}
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto'])

export interface PreparedReadme {
  html: string
  images: number
}

const NAMED: Record<string, string> = { colon: ':', tab: '\t', newline: '\n', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' }

function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (match, ref: string) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10)
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    }
    return NAMED[ref.toLowerCase()] ?? match
  })
}

function schemeOf(value: string): string | null {
  const plain = decodeEntities(value).replace(/[\u0000- \u007f-\u009f]+/g, '')
  const match = plain.match(/^([a-z][a-z0-9+.-]*):/i)
  return match ? match[1].toLowerCase() : null
}

/** A URL without a scheme, resolved as GitHub would resolve it. */
export function resolvePath(value: string, base: string): string {
  if (value === '' || value.startsWith('#')) return value
  if (value.startsWith('//')) return base + value.replace(/^\/+/, '')
  if (value.startsWith('/')) return `https://github.com${value}`
  return base + value.replace(/^\.\//, '')
}

const quoteAttr = (value: string) =>
  value.replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const OPEN_TAG = /^<([a-zA-Z][\w-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/
const CLOSE_TAG = /^<\/([a-zA-Z][\w-]*)\s*>/
const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

export function prepareReadme(input: string, owner: string, repo: string, dir = ''): PreparedReadme {
  const RAW = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${dir}`
  const BLOB = `https://github.com/${owner}/${repo}/blob/HEAD/${dir}`
  let images = 0
  let out = ''
  let i = 0

  const skipPast = (name: string) => {
    const close = new RegExp(`</${name}\\s*>`, 'ig')
    close.lastIndex = i
    const found = close.exec(input)
    i = found ? found.index + found[0].length : input.length
  }

  const rebuild = (name: string, rawAttrs: string): string => {
    const allowed = TAG_ATTRS[name]
    const attrs: string[] = []
    for (const m of rawAttrs.matchAll(ATTR)) {
      const attr = m[1].toLowerCase()
      if (!GLOBAL_ATTRS.has(attr) && !allowed?.has(attr)) continue
      let value = m[2] ?? m[3] ?? m[4] ?? ''
      if (attr === 'href' || attr === 'src') {
        const scheme = schemeOf(value)
        if (scheme !== null && !SAFE_SCHEMES.has(scheme)) continue
        if (scheme === null) value = resolvePath(value, attr === 'src' ? RAW : BLOB)
        if (name === 'img' && attr === 'src') {
          attrs.push(`data-src="${quoteAttr(value)}"`)
          continue
        }
      }
      if (name === 'input' && attr === 'type' && value.toLowerCase() !== 'checkbox') return ''
      attrs.push(m[2] === undefined && m[3] === undefined && m[4] === undefined ? attr : `${attr}="${quoteAttr(value)}"`)
    }
    if (name === 'a') attrs.push('target="_blank"', 'rel="noopener noreferrer"')
    if (name === 'img') {
      images += 1
      attrs.push('loading="lazy"')
    }
    if (name === 'input' && !attrs.some((a) => a.startsWith('disabled'))) attrs.push('disabled')
    return `<${name}${attrs.length ? ` ${[...new Set(attrs)].join(' ')}` : ''}>`
  }

  while (i < input.length) {
    const lt = input.indexOf('<', i)
    if (lt === -1) {
      out += input.slice(i)
      break
    }
    out += input.slice(i, lt)
    i = lt
    const rest = input.slice(i)

    if (rest.startsWith('<!--')) {
      const end = input.indexOf('-->', i + 4)
      i = end === -1 ? input.length : end + 3
      continue
    }

    const close = rest.match(CLOSE_TAG)
    if (close) {
      const name = close[1].toLowerCase()
      if (ALLOWED_TAGS.has(name) && !VOID_TAGS.has(name)) out += `</${name}>`
      i += close[0].length
      continue
    }

    const open = rest.match(OPEN_TAG)
    if (open) {
      const name = open[1].toLowerCase()
      i += open[0].length
      if (DROP_WITH_CONTENT.has(name)) {
        skipPast(name)
      } else if (name === 'a' && /\sclass\s*=\s*["']?[^"'>]*\banchor\b/i.test(open[2])) {
        skipPast('a')
      } else if (ALLOWED_TAGS.has(name)) {
        out += rebuild(name, open[2])
      }
      continue
    }

    out += '&lt;'
    i += 1
  }

  return { html: balanceHtml(out), images }
}

export function balanceHtml(html: string): string {
  const open: string[] = []
  const out = html.replace(/<(\/?)([a-z][\w-]*)([^>]*)>/gi, (tag, slash: string, rawName: string) => {
    const name = rawName.toLowerCase()
    if (VOID_TAGS.has(name)) return tag
    if (!slash) {
      open.push(name)
      return tag
    }
    const at = open.lastIndexOf(name)
    if (at === -1) return ''
    const closing = open.splice(at).reverse()
    return closing.map((n) => `</${n}>`).join('')
  })
  return out + open.reverse().map((n) => `</${n}>`).join('')
}

export function unparkImages(html: string): string {
  return html.replace(/<img\b([^>]*)>/gi, (tag) => tag.replace(/\sdata-src="/i, ' src="'))
}
