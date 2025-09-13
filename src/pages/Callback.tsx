import { useEffect, useState } from 'react'
import Spinner from '../components/Spinner'
import { exchangeCodeForTokens, type TokenResponse } from '../smart/auth'
import { saveTokens } from '../lib/authStorage'
import { useNavigate } from 'react-router-dom'

export default function Callback() {
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    useEffect(() => {
        (async () => {
            try {
                const p = new URLSearchParams(window.location.search)
                const code = p.get('code') || ''
                const state = p.get('state') || ''
                const err = p.get('error')
                const errDesc = p.get('error_description')

                if (err) throw new Error(`${err}: ${errDesc}`)

                const savedState = sessionStorage.getItem('smart_state')
                const verifier = sessionStorage.getItem('pkce_verifier')
                if (!code || !state || !verifier || state !== savedState) {
                    throw new Error('Missing code/state or state mismatch')
                }

                // Exchange code → tokens
                const token: TokenResponse = await exchangeCodeForTokens({ code, codeVerifier: verifier })

                // Persist tokens & cleanup PKCE artifacts
                saveTokens(token)
                sessionStorage.removeItem('smart_state')
                sessionStorage.removeItem('pkce_verifier')

                // Redirect to patients UI
                navigate('/patients', { replace: true })
            } catch (e: any) {
                setError(String(e?.message || e))
            }
        })()
    }, [navigate])

    if (error) {
        return (
            <div style={{ padding: 24, color: '#b91c1c', fontFamily:'system-ui,sans-serif' }}>
                <h3>OAuth Error</h3>
                <pre style={{ whiteSpace:'pre-wrap' }}>{error}</pre>
            </div>
        )
    }

    return <Spinner label="Completing sign-in with OpenEMR…" />
}
