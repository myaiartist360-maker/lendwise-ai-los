"use client"

import { useRef, useState } from 'react'
import { Upload, FileCheck2, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

type Doc = { docId: string; fileName: string; status: string }

export function FileUploadScreen({ onComplete }: AssetScreenProps) {
    const [docs, setDocs] = useState<Doc[]>([])
    const [busy, setBusy] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (!files.length) return
        setBusy(true)
        for (const f of files) {
            const res = await callAssetApi('upload-doc', { fileName: f.name })
            if (res.ok) setDocs(prev => [...prev, { docId: res.docId, fileName: res.fileName, status: res.status }])
        }
        setBusy(false)
        if (inputRef.current) inputRef.current.value = ''
    }

    const remove = (docId: string) => setDocs(prev => prev.filter(d => d.docId !== docId))

    return (
        <AssetCard icon={Upload} title="Document Upload" step={assetStep('file-upload')}>
            <p className="text-sm text-muted-foreground mb-3">
                Upload supporting documents — income proof, address proof, photographs.
            </p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={onPick} />
            <button
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                className="w-full border-2 border-dashed rounded-lg py-6 flex flex-col items-center gap-1.5 hover:bg-muted/30 transition-colors mb-3"
            >
                {busy
                    ? <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    : <Upload className="w-5 h-5 text-muted-foreground" />}
                <span className="text-xs text-muted-foreground">
                    {busy ? 'Uploading…' : 'Click to select files'}
                </span>
            </button>
            {docs.length > 0 && (
                <div className="space-y-1.5 mb-3">
                    {docs.map(d => (
                        <div key={d.docId} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-muted/30">
                            <FileCheck2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                            <span className="flex-1 truncate">{d.fileName}</span>
                            <span className="text-[10px] text-muted-foreground">{d.docId}</span>
                            <button onClick={() => remove(d.docId)} className="text-muted-foreground hover:text-destructive">
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            <Button size="sm" className="w-full" disabled={docs.length === 0 || busy}
                onClick={() => onComplete({ documents: docs })}>
                Continue ({docs.length} uploaded)
            </Button>
        </AssetCard>
    )
}
