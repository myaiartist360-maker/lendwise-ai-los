"use client"

import { LucideIcon } from 'lucide-react'

/** Shared shell for every in-chat asset screen — keeps mini-forms visually consistent. */
export function AssetCard({
    icon: Icon,
    title,
    step,
    children,
}: {
    icon: LucideIcon
    title: string
    step?: string
    children: React.ReactNode
}) {
    return (
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden w-full max-w-xl">
            <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-semibold text-sm">{title}</span>
                </div>
                {step && <span className="text-[11px] text-muted-foreground font-medium shrink-0">{step}</span>}
            </div>
            <div className="p-4">{children}</div>
        </div>
    )
}
