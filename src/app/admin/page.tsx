import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Settings, Boxes, Puzzle, Fingerprint, Activity, FileSpreadsheet } from 'lucide-react'

export default async function AdminDashboard() {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
        redirect('/login')
    }

    // Very basic Role check (assuming user metadata or roles table)
    const { data: userRole } = await supabase
        .from('user_roles')
        .select('roles(name)')
        .eq('user_id', user.id)
        .single()

    // For this demo, let's allow all or check if they are ADMIN
    const roles: any = userRole?.roles;
    const roleName = Array.isArray(roles) ? roles[0]?.name : roles?.name;
    if (roleName !== 'ADMIN' && process.env.NODE_ENV === 'production') {
        // redirect('/') 
    }

    return (
        <div className="flex-1 flex flex-col h-screen bg-muted/10 overflow-y-auto w-full">
            <div className="p-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground mt-1">Manage LOS configurations, BRE rules, and API connectors.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">Products & Fields</CardTitle>
                            <Boxes className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">3</div>
                            <p className="text-xs text-muted-foreground">Active Loan Products</p>
                        </CardContent>
                    </Card>

                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">Business Rules</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">12</div>
                            <p className="text-xs text-muted-foreground">Active BRE Conditions</p>
                        </CardContent>
                    </Card>

                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">API Connectors</CardTitle>
                            <Puzzle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">5</div>
                            <p className="text-xs text-muted-foreground">Configured Endpoints</p>
                        </CardContent>
                    </Card>

                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">OCR Mappings</CardTitle>
                            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">8</div>
                            <p className="text-xs text-muted-foreground">Document Types Mapped</p>
                        </CardContent>
                    </Card>

                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">System Prompts</CardTitle>
                            <Fingerprint className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1</div>
                            <p className="text-xs text-muted-foreground">Active AI Persona</p>
                        </CardContent>
                    </Card>

                    <Card className="hover:bg-accent/50 cursor-pointer transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-medium">System Logs</CardTitle>
                            <Settings className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1.2k</div>
                            <p className="text-xs text-muted-foreground">Audit & API Logs</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
