import React, { useEffect, useState } from 'react'
import { fetchFHIR } from '../lib/authClient'

type HumanName = { family?: string; given?: string[] }
type Patient = { id?: string; name?: HumanName[]; gender?: string; birthDate?: string }
type BundleEntry<T> = { resource?: T }
type Bundle<T> = { resourceType: 'Bundle'; entry?: BundleEntry<T>[] }

function displayName(p: Patient) {
    const n = p.name?.[0]
    const given = (n?.given || []).join(' ')
    const family = n?.family || ''
    const full = [given, family].filter(Boolean).join(' ')
    return full || '(no name)'
}

export default function Patients() {
    const [rows, setRows] = useState<Patient[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        (async () => {
            try {
                setLoading(true)
                setError(null)

                // Fetch first page; tweak _count or add paging as needed
                const resp = await fetchFHIR('/Patient?_count=25')
                const bundle: Bundle<Patient> = await resp.json()
                const pts = (bundle.entry || [])
                    .map(e => e.resource)
                    .filter((r): r is Patient => !!r)
                setRows(pts)
            } catch (e: any) {
                setError(String(e?.message || e))
            } finally {
                setLoading(false)
            }
        })()
    }, [])

    if (loading) return <div style={{ padding:24 }}>Loading patients…</div>
    if (error) return <div style={{ padding:24, color:'#b91c1c' }}>Error: {error}</div>

    return (
        <div style={{ padding: 24, fontFamily:'system-ui,sans-serif' }}>
            <h2>Patients</h2>
            <p style={{ color:'#555' }}>Showing {rows.length} record(s)</p>
            <div style={{ overflowX:'auto' }}>
                <table style={{ borderCollapse:'collapse', minWidth: 720 }}>
                    <thead>
                    <tr>
                        <th style={th}>ID</th>
                        <th style={th}>Name</th>
                        <th style={th}>Gender</th>
                        <th style={th}>Birth Date</th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map(r => (
                        <tr key={r.id}>
                            <td style={td}>{r.id}</td>
                            <td style={td}>{displayName(r)}</td>
                            <td style={td}>{r.gender || ''}</td>
                            <td style={td}>{r.birthDate || ''}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

const th: React.CSSProperties = { textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'10px 8px', fontWeight:600 }
const td: React.CSSProperties = { borderBottom:'1px solid #f1f5f9', padding:'10px 8px' }
