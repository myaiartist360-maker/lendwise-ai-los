"use client"

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { FileText, RefreshCw, AlertCircle } from 'lucide-react'

type Application = {
    id: string
    status: string
    created_at: string
    products: {
        name: string
    } | { name: string }[] | null
}

export function MyApplications({ userEmail }: { userEmail: string | undefined }) {
    const [applications, setApplications] = useState<Application[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()

    const fetchApplications = async () => {
        setIsLoading(true)
        setError(null)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) throw new Error("Not authenticated")

            const { data, error } = await supabase
                .from('loan_applications')
                .select(`
                    id,
                    status,
                    created_at,
                    products (
                        name
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (error) throw error

            setApplications(data || [])
        } catch (err: any) {
            console.error("Error fetching applications:", err)
            setError(err.message || "Failed to load applications")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchApplications()
    }, [])

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'DRAFT': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
            case 'SUBMITTED': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
            case 'IN_REVIEW': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
            case 'APPROVED': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            case 'REJECTED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
        }
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-muted/10 p-8">
            <div className="max-w-4xl mx-auto w-full flex flex-col h-full">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-3xl font-semibold tracking-tight">My Applications</h2>
                        <p className="text-muted-foreground mt-2">
                            View and manage your loan applications.
                        </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchApplications} disabled={isLoading} className="gap-2">
                        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-md bg-destructive/10 text-destructive flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}

                <ScrollArea className="flex-1 pr-4">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <Card key={i} className="animate-pulse">
                                    <CardHeader className="pb-2">
                                        <div className="h-5 bg-muted rounded w-1/4 mb-2"></div>
                                        <div className="h-4 bg-muted rounded w-1/3"></div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="h-4 bg-muted rounded w-1/5"></div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : applications.length === 0 ? (
                        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
                            <FileText className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
                            <CardTitle className="mb-2">No Applications Found</CardTitle>
                            <CardDescription>
                                You haven't started any loan applications yet. Head over to the Chat Mode or Classic Form to create one.
                            </CardDescription>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {applications.map((app) => (
                                <Card key={app.id} className="hover:bg-accent/50 transition-colors">
                                    <CardContent className="p-6 flex justify-between items-center">
                                        <div>
                                            <h3 className="font-semibold text-lg mb-1">
                                                {Array.isArray(app.products) ? app.products[0]?.name : app.products?.name || 'Unknown Product'}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                Started on {new Date(app.created_at).toLocaleDateString()}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1 font-mono">
                                                ID: {app.id.substring(0, 8)}...
                                            </p>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                                                {app.status}
                                            </span>
                                            <Button variant="ghost" size="sm">View Details</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </div>
        </div>
    )
}
