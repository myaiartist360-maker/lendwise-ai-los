"use client"

import { Button } from '@/components/ui/button'
import {
    MessageSquare,
    FileText,
    Settings,
    LogOut,
    Moon,
    Sun,
    LayoutDashboard,
    BookOpen
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

export function AppSidebar({
    userEmail,
    currentMode,
    onModeChange
}: {
    userEmail: string | undefined
    currentMode?: 'chat' | 'form' | 'applications' | 'policies' | 'settings'
    onModeChange?: (mode: 'chat' | 'form' | 'applications' | 'policies' | 'settings') => void
}) {
    const { theme, setTheme } = useTheme()
    const router = useRouter()
    const supabase = createClient()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    return (
        <div className="w-64 border-r bg-muted/20 h-full flex flex-col justify-between p-4 shrink-0">
            <div>
                <div className="flex items-center gap-2 mb-8 px-2">
                    <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-lg">L</span>
                    </div>
                    <span className="font-semibold text-lg">LOS Assistant</span>
                </div>

                <nav className="flex flex-col gap-2">
                    <Button
                        variant={currentMode === 'chat' ? 'secondary' : 'ghost'}
                        className="justify-start gap-2"
                        onClick={() => onModeChange?.('chat')}
                    >
                        <MessageSquare className="w-4 h-4" />
                        Chat Mode
                    </Button>
                    <Button
                        variant={currentMode === 'form' ? 'secondary' : 'ghost'}
                        className="justify-start gap-2"
                        onClick={() => onModeChange?.('form')}
                    >
                        <LayoutDashboard className="w-4 h-4" />
                        Classic Form Mode
                    </Button>
                    <Button
                        variant={currentMode === 'applications' ? 'secondary' : 'ghost'}
                        className="justify-start gap-2"
                        onClick={() => onModeChange?.('applications')}
                    >
                        <FileText className="w-4 h-4" />
                        My Applications
                    </Button>
                    <Button
                        variant={currentMode === 'policies' ? 'secondary' : 'ghost'}
                        className="justify-start gap-2"
                        onClick={() => onModeChange?.('policies')}
                    >
                        <BookOpen className="w-4 h-4" />
                        Credit Policies
                    </Button>
                    <Button
                        variant={currentMode === 'settings' ? 'secondary' : 'ghost'}
                        className="justify-start gap-2"
                        onClick={() => onModeChange?.('settings')}
                    >
                        <Settings className="w-4 h-4" />
                        Settings
                    </Button>
                </nav>
            </div>

            <div className="border-t pt-4">
                <div className="flex items-center gap-3 px-2 mb-4">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src="" />
                        <AvatarFallback>{userEmail?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium truncate">{userEmail}</span>
                        <span className="text-xs text-muted-foreground">User Profile</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        title="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </Button>
                    <Button
                        variant="ghost"
                        className="justify-start gap-2 flex-1"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-4 h-4" />
                        Log out
                    </Button>
                </div>
            </div>
        </div>
    )
}
