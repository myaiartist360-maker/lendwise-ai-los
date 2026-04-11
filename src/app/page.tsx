import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { MainDashboard } from '@/components/main-dashboard'

export default async function Home() {
  const supabase = createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return <MainDashboard userEmail={user.email} />
}
