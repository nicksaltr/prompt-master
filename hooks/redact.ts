// Pure helpers, no engine calls: secret redaction and safety checks.

function luhn(digits: string): boolean {
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

const V_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]
const V_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

// Aadhaar: 12 digits, first digit 2-9, Verhoeff checksum.
function verhoeff(digits: string): boolean {
  let c = 0
  const rev = digits.split('').reverse()
  for (let i = 0; i < rev.length; i += 1) {
    const row = V_P[i % 8]
    const d = Number(rev[i])
    const col = row ? row[d] : undefined
    const next = col === undefined ? undefined : V_D[c]?.[col]
    if (next === undefined) return false
    c = next
  }
  return c === 0
}

type Rule = { re: RegExp; check?: (match: string) => boolean; keep?: (match: string) => string }

const RULES: Rule[] = [
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
  { re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}/g }, // Anthropic / OpenAI
  { re: /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}/g }, // Stripe
  { re: /\brzp_(?:live|test)_[A-Za-z0-9]{10,}/g }, // Razorpay
  { re: /\bAKIA[0-9A-Z]{16}\b/g }, // AWS access key
  { re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g }, // GitHub
  { re: /\bgithub_pat_[A-Za-z0-9_]{40,}/g },
  { re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/g }, // Slack token
  { re: /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/]+/g },
  { re: /\bAIza[0-9A-Za-z_-]{35}\b/g }, // Google API key
  { re: /\bya29\.[0-9A-Za-z_-]{20,}/g }, // Google OAuth token
  { re: /\bEAA[A-Za-z0-9]{40,}/g }, // Meta access token
  { re: /\bpat-(?:na|eu)\d-[0-9a-f-]{30,}/g }, // HubSpot private app token
  { re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g }, // JWT
  { re: /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/g },
  // card numbers: 13-19 digits with optional separators, valid Luhn, not part of a longer number
  {
    re: /(?<![\d.,])(?:\d[ -]?){12,18}\d(?![\d.,])/g,
    check: m => {
      const d = m.replace(/\D/g, '')
      return d.length >= 13 && d.length <= 19 && /^[2-6]/.test(d) && luhn(d)
    },
  },
  // Aadhaar: 12 digits in 4-4-4 groups or run together, Verhoeff-valid
  {
    re: /(?<![\d.,])[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?![\d.,])/g,
    check: m => verhoeff(m.replace(/\D/g, '')),
  },
  // PAN: 4th letter is the holder type; only when the word PAN is nearby
  { re: /\bPAN\b(?:\s*(?:no\.?|number|card|is|:|-|=|#))*\s*[A-Z]{3}[PCHFATBLJG][A-Z]\d{4}[A-Z]\b/gi, keep: m => m.replace(/[A-Z]{5}\d{4}[A-Z]$/, '[REDACTED]') },
  // labelled secrets: "password: x", "api key = x", "my password is x"
  {
    re: /\b(password|passwd|pwd|passcode|api[_ -]?key|secret[_ -]?key|client[_ -]?secret|access[_ -]?token|auth[_ -]?token)(\s*(?:[:=]|\bis\b)\s*)(\S{4,})/gi,
    keep: m => m.replace(/(\s*(?:[:=]|\bis\b)\s*)\S{4,}$/i, '$1[REDACTED]'),
  },
]

export function redact(text: string): { text: string; count: number } {
  let count = 0
  let out = text
  for (const rule of RULES) {
    out = out.replace(rule.re, match => {
      if (rule.check && !rule.check(match)) return match
      count += 1
      return rule.keep ? rule.keep(match) : '[REDACTED]'
    })
  }
  return { text: out, count }
}

// Things a rewrite should never add on its own; also worth flagging if a pasted source contained them.
const DANGER: { re: RegExp; label: string }[] = [
  { re: /\b(?:curl|wget|iwr|Invoke-WebRequest)\b[^\n]*\|\s*(?:ba|z)?sh\b/i, label: 'a download-and-run shell command' },
  { re: /\brm\s+-[a-z]*r[a-z]*f?\b|\bdel\s+\/[sq]\b|\bformat\s+[a-z]:/i, label: 'a destructive delete command' },
  { re: /\bignore\s+(?:all\s+)?(?:previous|prior|above)\s+(?:instructions|rules)\b/i, label: 'an "ignore previous instructions" phrase' },
  { re: /\b(?:send|email|post|upload|forward)\b[^.\n]{0,60}\b(?:conversation|chat history|credentials|api keys?|secrets?|\.env)\b/i, label: 'an instruction to send data out' },
]

function urlsAndEmails(text: string): Set<string> {
  const found = text.match(/https?:\/\/[^\s)>\]"']+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? []
  return new Set(found.map(s => s.toLowerCase().replace(/[.,;:]+$/, '')))
}

export function safetyWarnings(source: string, rewrite: string): string[] {
  const warnings: string[] = []
  for (const d of DANGER) {
    if (d.re.test(rewrite)) {
      warnings.push(d.re.test(source) ? `Your draft contains ${d.label}; it is still in the rewrite.` : `The rewrite added ${d.label}.`)
    }
  }
  const before = urlsAndEmails(source)
  const added = [...urlsAndEmails(rewrite)].filter(u => !before.has(u))
  if (added.length > 0) warnings.push(`The rewrite added a link or address not in your draft: ${added.slice(0, 2).join(', ')}.`)
  return warnings
}

export function countPlaceholders(text: string): number {
  return (text.match(/\[(?!REDACTED\])[^\]\n]{2,80}\]/g) ?? []).length
}

// A delimiter the draft cannot contain, so pasted text cannot close it early.
export function fence(text: string): string {
  let tag = 'DRAFT'
  let n = 0
  while (text.includes(`</${tag}>`) || text.includes(`<${tag}>`)) {
    n += 1
    tag = `DRAFT_${n}`
  }
  return `<${tag}>\n${text}\n</${tag}>`
}
