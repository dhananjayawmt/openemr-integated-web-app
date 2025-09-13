export type StoredTokens = {
    access_token: string
    refresh_token?: string
    token_type: string
    scope?: string
    /** absolute epoch ms when access token expires */
    expires_at: number
}

const KEY = 'oemr_tokens'

export function saveTokens(token: { access_token: string; refresh_token?: string; token_type: string; scope?: string; expires_in?: number }) {
    const expiresAt = Date.now() + ((token.expires_in ?? 300) * 1000) - 5000 // 5s clock skew
    const data: StoredTokens = {
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        token_type: token.token_type,
        scope: token.scope,
        expires_at: expiresAt
    }
    localStorage.setItem(KEY, JSON.stringify(data))
    return data
}

export function loadTokens(): StoredTokens | null {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    try { return JSON.parse(raw) as StoredTokens } catch { return null }
}

export function clearTokens() {
    localStorage.removeItem(KEY)
}

export function isExpired(t?: StoredTokens | null) {
    if (!t) return true
    return Date.now() >= t.expires_at
}
