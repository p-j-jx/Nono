/**
 * RFC 4180 compliant CSV parser for batch SKU imports.
 * Properly handles UTF-8 BOM, CRLF/LF line endings, quoted fields containing commas,
 * and escaped double quotes ("").
 */

export function parseCsvLine(line: string): string[] {
  const fields: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ",") {
        fields.push(current.trim())
        current = ""
      } else {
        current += ch
      }
    }
  }
  fields.push(current.trim())
  return fields
}

export function splitCsvLines(text: string): string[] {
  const cleaned = text.replace(/^\uFEFF/, "").trim()
  if (!cleaned) return []

  const rows: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i]
    if (ch === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        current += '""'
        i++
      } else {
        inQuotes = !inQuotes
        current += ch
      }
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && cleaned[i + 1] === "\n") i++
      if (current.trim().length > 0) rows.push(current)
      current = ""
    } else {
      current += ch
    }
  }
  if (current.trim().length > 0) rows.push(current)
  return rows
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value)
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}
