"use client"

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileText, Folder, Plus, Save, Check, Loader2, ChevronRight, ChevronDown } from 'lucide-react'

type PolicyNode = {
    name: string
    type: 'file' | 'directory'
    path: string
    filename?: string
    children?: PolicyNode[]
}

export function PolicyManager() {
    const [tree, setTree] = useState<PolicyNode[]>([])
    const [selectedPath, setSelectedPath] = useState<string | null>(null)
    const [content, setContent] = useState('')
    const [originalContent, setOriginalContent] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [showNewForm, setShowNewForm] = useState(false)
    const [newFileName, setNewFileName] = useState('')
    const [newFileDir, setNewFileDir] = useState('products')
    const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set(['products', 'customer_types']))

    const loadTree = useCallback(async () => {
        try {
            const res = await fetch('/api/policies')
            const data = await res.json()
            setTree(data.policies || [])
        } catch (err) {
            console.error('Failed to load policies:', err)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => { loadTree() }, [loadTree])

    const loadPolicy = async (filePath: string) => {
        try {
            const res = await fetch(`/api/policies?path=${encodeURIComponent(filePath)}`)
            const data = await res.json()
            setContent(data.content || '')
            setOriginalContent(data.content || '')
            setSelectedPath(filePath)
            setSaved(false)
        } catch (err) {
            console.error('Failed to load policy:', err)
        }
    }

    const savePolicy = async () => {
        if (!selectedPath) return
        setIsSaving(true)
        try {
            await fetch('/api/policies', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: selectedPath, content })
            })
            setOriginalContent(content)
            setSaved(true)
            setTimeout(() => setSaved(false), 2000)
        } catch (err) {
            console.error('Failed to save:', err)
        } finally {
            setIsSaving(false)
        }
    }

    const createPolicy = async () => {
        if (!newFileName.trim()) return
        const fileName = newFileName.trim().toLowerCase().replace(/\s+/g, '_') + '.md'
        const filePath = `${newFileDir}/${fileName}`
        const template = `# ${newFileName.trim()} — Credit Policy\n\n## Product Overview\n- **Purpose**: \n- **Loan Amount**: \n- **Tenure**: \n- **Interest Rate**: \n\n---\n\n## Eligibility Criteria\n\n| Parameter | Value |\n|-----------|-------|\n| Min Age | |\n| Max Age | |\n| Min Income | |\n| Min Credit Score | |\n\n---\n\n## Required Documents\n1. \n2. \n3. \n\n---\n\n## Workflow Steps\n\n### 1. Need Assessment\n- \n\n### 2. Information Collection\n- \n\n### 3. Eligibility Check\n- \n\n---\n\n## Decision Rules\n\n### Auto-Approve:\n- \n\n### Refer:\n- \n\n### Decline:\n- \n`

        try {
            const res = await fetch('/api/policies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: filePath, content: template })
            })
            if (res.ok) {
                setShowNewForm(false)
                setNewFileName('')
                await loadTree()
                loadPolicy(filePath)
            }
        } catch (err) {
            console.error('Failed to create:', err)
        }
    }

    const toggleDir = (dirName: string) => {
        setExpandedDirs(prev => {
            const next = new Set(prev)
            next.has(dirName) ? next.delete(dirName) : next.add(dirName)
            return next
        })
    }

    const hasChanges = content !== originalContent

    const renderNode = (node: PolicyNode, depth = 0) => {
        if (node.type === 'directory') {
            const isExpanded = expandedDirs.has(node.name)
            return (
                <div key={node.path}>
                    <button
                        onClick={() => toggleDir(node.name)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted/50 rounded-lg transition-colors"
                        style={{ paddingLeft: `${depth * 16 + 12}px` }}
                    >
                        {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
                        <Folder className="w-4 h-4 text-amber-500" />
                        <span className="capitalize font-medium">{node.name.replace(/_/g, ' ')}</span>
                    </button>
                    {isExpanded && node.children?.map(child => renderNode(child, depth + 1))}
                </div>
            )
        }

        const isSelected = selectedPath === node.path
        return (
            <button
                key={node.path}
                onClick={() => loadPolicy(node.path)}
                className={`flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg transition-colors ${isSelected ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/50'
                    }`}
                style={{ paddingLeft: `${depth * 16 + 12}px` }}
            >
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="capitalize truncate">{node.name}</span>
            </button>
        )
    }

    return (
        <div className="flex-1 flex h-full bg-muted/10">
            {/* Sidebar — Policy Tree */}
            <div className="w-72 border-r bg-background flex flex-col">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="font-semibold text-sm">Credit Policies</h2>
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setShowNewForm(!showNewForm)}>
                        <Plus className="w-3.5 h-3.5 mr-1" /> New
                    </Button>
                </div>

                {showNewForm && (
                    <div className="p-3 border-b space-y-2 bg-muted/20">
                        <Input
                            value={newFileName}
                            onChange={e => setNewFileName(e.target.value)}
                            placeholder="Policy name..."
                            className="h-8 text-sm"
                        />
                        <select
                            value={newFileDir}
                            onChange={e => setNewFileDir(e.target.value)}
                            className="w-full h-8 text-sm rounded-md border bg-background px-2"
                        >
                            <option value="products">products/</option>
                            <option value="customer_types">customer_types/</option>
                            <option value=".">root</option>
                        </select>
                        <Button size="sm" className="w-full h-7 text-xs" onClick={createPolicy}>Create Policy</Button>
                    </div>
                )}

                <ScrollArea className="flex-1 p-2">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <>
                            {tree.filter(n => n.type === 'file').map(node => renderNode(node))}
                            {tree.filter(n => n.type === 'directory').map(node => renderNode(node))}
                        </>
                    )}
                </ScrollArea>
            </div>

            {/* Content — Editor */}
            <div className="flex-1 flex flex-col">
                {selectedPath ? (
                    <>
                        <div className="p-4 border-b flex items-center justify-between bg-background">
                            <div>
                                <p className="text-sm font-medium capitalize">{selectedPath.replace(/_/g, ' ').replace('.md', '')}</p>
                                <p className="text-xs text-muted-foreground">{selectedPath}</p>
                            </div>
                            <Button
                                size="sm"
                                onClick={savePolicy}
                                disabled={isSaving || !hasChanges}
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : saved ? <Check className="w-4 h-4 mr-1" /> : <Save className="w-4 h-4 mr-1" />}
                                {saved ? 'Saved!' : 'Save'}
                            </Button>
                        </div>
                        <div className="flex-1 p-4">
                            <textarea
                                value={content}
                                onChange={e => { setContent(e.target.value); setSaved(false) }}
                                className="w-full h-full resize-none font-mono text-sm leading-relaxed bg-background border rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-primary/30"
                                spellCheck={false}
                            />
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p className="font-medium">Select a policy to view or edit</p>
                            <p className="text-sm mt-1">These policies guide the AI assistant during loan processing</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
