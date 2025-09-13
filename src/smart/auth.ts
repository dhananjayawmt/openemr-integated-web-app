import { OPENEMR, SCOPE } from '../config/api_config.ts'

export type TokenResponse = {
    access_token: string
    token_type: 'Bearer'
    expires_in?: number
    refresh_token?: string
    id_token?: string
    scope?: string
    patient?: string
}

/** Read body ONCE and try JSON; fall back to raw text */
async function readBodyOnce(resp: Response): Promise<any> {
    const raw = await resp.text()            // ← single read
    try {
        return JSON.parse(raw)
    } catch {
        return raw
    }
}

/** Build SMART authorize URL with PKCE */
export function buildAuthorizeUrl(opts: {
    codeChallenge: string
    state: string
}) {
    const params = new URLSearchParams({
        response_type: 'code',
        client_id: OPENEMR.CLIENT_ID,
        redirect_uri: OPENEMR.REDIRECT_URI,
        scope: SCOPE,
        state: opts.state,
        aud: OPENEMR.FHIR_BASE_ABSOLUTE,
        code_challenge: opts.codeChallenge,
        code_challenge_method: 'S256',
    })
    return `${OPENEMR.AUTHORIZE_URL}?${params.toString()}`
}

/** Exchange code → tokens (confidential client via Basic auth) */
export async function exchangeCodeForTokens(args: {
    code: string
    codeVerifier: string
}): Promise<TokenResponse> {
    const b64 = btoa(`${OPENEMR.CLIENT_ID}:${OPENEMR.CLIENT_SECRET}`)
    const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code: args.code,
        redirect_uri: OPENEMR.REDIRECT_URI,
        code_verifier: args.codeVerifier,
    })

    const resp = await fetch(OPENEMR.TOKEN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${b64}`,
        },
        body,
        redirect: 'follow',
    })

    const payload = await readBodyOnce(resp)
    if (!resp.ok) {
        // Log useful context during dev
        console.error('Token error', { status: resp.status, payload })
        throw new Error(`Token error ${resp.status}: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`)
    }
    return payload as TokenResponse
}

/** Refresh tokens (optional) */
export async function refreshTokens(refreshToken: string): Promise<TokenResponse>  {
    const b64 = btoa(`${OPENEMR.CLIENT_ID}:${OPENEMR.CLIENT_SECRET}`)
    const body = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
    })

    const resp = await fetch(OPENEMR.TOKEN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${b64}`,
        },
        body,
        redirect: 'follow',
    })

    const payload = await readBodyOnce(resp)
    if (!resp.ok) {
        console.error('Refresh error', { status: resp.status, payload })
        throw new Error(`Refresh error ${resp.status}: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`)
    }
    return payload as TokenResponse
}
