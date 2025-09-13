import { loadTokens, isExpired, saveTokens, clearTokens } from './authStorage'
import { refreshTokens } from '../smart/auth'
import { OPENEMR } from '../config/api_config'

export async function ensureAccessToken(): Promise<string> {
    const tok = loadTokens()
    if (tok && !isExpired(tok)) return tok.access_token
    if (tok?.refresh_token) {
        const refreshed = await refreshTokens(tok.refresh_token)
        const saved = saveTokens(refreshed)
        return saved.access_token
    }
    throw new Error('No valid session')
}

/** Fetch helper for FHIR with auto token + headers. Throws on non-OK. */
export async function fetchFHIR(pathAndQuery: string, init: RequestInit = {}) {
    const access = await ensureAccessToken()
    const headers = new Headers(init.headers || {})
    headers.set('Authorization', `Bearer ${access}`)
    headers.set('Accept', 'application/fhir+json')
    const resp = await fetch(`${OPENEMR.FHIR_BASE}${pathAndQuery}`, { ...init, headers })
    if (!resp.ok) {
        // If unauthorized, clear session to force re-auth on next page load
        if (resp.status === 401) clearTokens()
        const text = await resp.text()
        throw new Error(`FHIR ${resp.status}: ${text}`)
    }
    return resp
}
