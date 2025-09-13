import { randomUrlSafe, sha256ToB64Url } from '../smart/pkce'
import { buildAuthorizeUrl } from '../smart/auth'

export default function App() {
    const start = async () => {
        const state = randomUrlSafe(32)
        const verifier = randomUrlSafe(64)
        const challenge = await sha256ToB64Url(verifier)

        sessionStorage.setItem('smart_state', state)
        sessionStorage.setItem('pkce_verifier', verifier)

        const url = buildAuthorizeUrl({ codeChallenge: challenge, state })
        window.location.assign(url)
    }

    return (
        <div style={{ padding: 24 }}>
            <h2>OpenEMR SMART on FHIR — Authorization Code + PKCE</h2>
            <p>Click to start OAuth on OpenEMR and select a patient.</p>
            <button onClick={start}>Connect to OpenEMR</button>
        </div>
    )
}
