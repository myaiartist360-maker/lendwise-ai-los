"use client"

import { useState } from 'react'
import { AppSidebar } from '@/components/sidebar'
import { ChatArea } from '@/components/chat-area'
import { StructuredForm } from '@/components/structured-form'
import { MyApplications } from '@/components/my-applications'
import { SetupWizard } from '@/components/setup-wizard'
import { PolicyManager } from '@/components/policy-manager'

export function MainDashboard({ userEmail }: { userEmail: string | undefined }) {
    const [mode, setMode] = useState<'chat' | 'form' | 'applications' | 'policies' | 'setup'>('chat')

    return (
        <div className="flex h-screen bg-background overflow-hidden w-full">
            <AppSidebar userEmail={userEmail} currentMode={mode} onModeChange={setMode} />
            {mode === 'chat' && <ChatArea />}
            {mode === 'form' && <StructuredForm />}
            {mode === 'applications' && <MyApplications userEmail={userEmail} />}
            {mode === 'policies' && <PolicyManager />}
            {mode === 'setup' && <SetupWizard />}
        </div>
    )
}
