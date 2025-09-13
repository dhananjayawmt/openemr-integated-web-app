export function base64Url(bytes: ArrayBuffer): string {
    const arr = new Uint8Array(bytes)
    let str = ''
    for (let i = 0; i < arr.length; i++) str += String.fromCharCode(arr[i])
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function randomUrlSafe(length = 64): string {
    const arr = new Uint8Array(length)
    crypto.getRandomValues(arr)
    return base64Url(arr.buffer).slice(0, length)
}

export async function sha256ToB64Url(input: string): Promise<string> {
    const bytes = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return base64Url(digest)
}
