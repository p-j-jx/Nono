import crypto from "node:crypto"

const PREFIX = "enc:v1:"

function getEncryptionKey(): Buffer | null {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret || secret.trim().length < 8) return null
  return crypto.createHash("sha256").update(secret.trim()).digest()
}

/**
 * Encrypts sensitive user secrets (such as third-party AI API keys) using AES-256-GCM.
 * Format: enc:v1:<iv_b64>:<authTag_b64>:<ciphertext_b64>
 */
export function encryptSecret(plaintext: string): string {
  const trimmed = plaintext.trim()
  if (!trimmed) return ""
  if (trimmed.startsWith(PREFIX)) return trimmed

  const key = getEncryptionKey()
  if (!key) {
    // Fallback gracefully in local dev if AUTH_SECRET isn't set
    return trimmed
  }

  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([
    cipher.update(trimmed, "utf8"),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()

  return `${PREFIX}${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`
}

/**
 * Decrypts an AES-256-GCM encrypted secret.
 * Transparently returns legacy plaintext values (those without the enc:v1: prefix)
 * so existing accounts continue working without forced re-entry.
 */
export function decryptSecret(stored: string | null | undefined): string | null {
  if (!stored) return null
  const value = stored.trim()
  if (!value) return null

  if (!value.startsWith(PREFIX)) {
    return value
  }

  const key = getEncryptionKey()
  if (!key) return null

  try {
    const body = value.slice(PREFIX.length)
    const parts = body.split(":")
    if (parts.length !== 3) return null
    const [ivB64, tagB64, dataB64] = parts
    const iv = Buffer.from(ivB64, "base64")
    const tag = Buffer.from(tagB64, "base64")
    const ciphertext = Buffer.from(dataB64, "base64")

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv)
    decipher.setAuthTag(tag)
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ])
    return decrypted.toString("utf8")
  } catch {
    return null
  }
}

export function isEncryptedSecret(stored: string | null | undefined): boolean {
  return Boolean(stored && stored.startsWith(PREFIX))
}
