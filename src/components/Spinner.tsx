export default function Spinner({ label = 'Loading…' }: { label?: string }) {
    return (
        <div style={{ display:'grid', placeItems:'center', minHeight:'60vh' }}>
            <div style={{ fontFamily:'system-ui, sans-serif', textAlign:'center' }}>
                <div style={{
                    width:48, height:48, margin:'0 auto 12px', borderRadius:'50%',
                    border:'4px solid #ddd', borderTopColor:'#3b82f6', animation:'spin 1s linear infinite'
                }} />
                <div>{label}</div>
            </div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )
}
