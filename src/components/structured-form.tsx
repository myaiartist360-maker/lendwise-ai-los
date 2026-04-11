"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { createClient } from '@/utils/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export function StructuredForm() {
    const supabase = createClient()
    const { toast } = useToast()
    const [isSaving, setIsSaving] = useState(false)
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        loanType: 'Personal Loan',
        loanAmount: '',
        purpose: '',
        employmentStatus: '',
        annualIncome: ''
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSave = async () => {
        setIsSaving(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("User not authenticated")

            // 1. Find product ID for 'Personal Loan' (or whatever is selected)
            const { data: product } = await supabase
                .from('products')
                .select('id')
                .ilike('name', formData.loanType)
                .single()

            const product_id = product?.id || 'a50e97ab-43b9-44d4-8dcf-4e76ea02ed19' // Fallback to personal loan seed ID

            // 2. Insert Loan Application
            const { data: application, error: appError } = await supabase
                .from('loan_applications')
                .insert({
                    user_id: user.id,
                    product_id: product_id,
                    status: 'SUBMITTED'
                })
                .select()
                .single()

            if (appError) throw appError

            // (Optional in real app: Insert individual fields into loan_application_fields)

            toast({
                title: "Application Saved",
                description: `Successfully submitted application ID: ${application.id.substring(0, 8)}`,
            })
        } catch (error: any) {
            console.error("Save error:", error)
            toast({
                title: "Error saving application",
                description: error.message || "An unexpected error occurred",
                variant: "destructive"
            })
        } finally {
            setIsSaving(false)
        }
    }
    return (
        <div className="flex-1 flex flex-col h-full bg-muted/10 p-8">
            <ScrollArea className="flex-1">
                <div className="max-w-3xl mx-auto w-full space-y-6">
                    <div>
                        <h2 className="text-3xl font-semibold tracking-tight">Structured Application</h2>
                        <p className="text-muted-foreground mt-2">
                            View and edit the data extracted from your conversation.
                        </p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Details</CardTitle>
                            <CardDescription>Basic information about the applicant.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" placeholder="e.g. John" value={formData.firstName} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" placeholder="e.g. Doe" value={formData.lastName} onChange={handleChange} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Loan Details</CardTitle>
                            <CardDescription>Product type and requirements.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="loanType">Loan Type</Label>
                                <Input id="loanType" placeholder="Personal Loan" value={formData.loanType} onChange={handleChange} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="loanAmount">Amount</Label>
                                    <Input id="loanAmount" placeholder="$10,000" type="number" value={formData.loanAmount} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="purpose">Purpose</Label>
                                    <Input id="purpose" placeholder="Debt consolidation" value={formData.purpose} onChange={handleChange} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Financial Information</CardTitle>
                            <CardDescription>Income and employment details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="employmentStatus">Employment Status</Label>
                                    <Input id="employmentStatus" placeholder="Employed" value={formData.employmentStatus} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="annualIncome">Annual Income</Label>
                                    <Input id="annualIncome" placeholder="$75,000" type="number" value={formData.annualIncome} onChange={handleChange} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setFormData({ firstName: '', lastName: '', loanType: 'Personal Loan', loanAmount: '', purpose: '', employmentStatus: '', annualIncome: '' })}>Discard Changes</Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Application
                        </Button>
                    </div>
                </div>
            </ScrollArea>
        </div>
    )
}
