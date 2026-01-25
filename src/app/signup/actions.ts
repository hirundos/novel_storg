'use server'

import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export async function signup(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const displayName = formData.get('displayName') as string

    if (!email || !password) {
        redirect('/signup?error=missing-credentials')
    }

    const supabase = await createClient()

    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                display_name: displayName || null,
            },
        },
    })

    if (authError) {
        console.error('Signup error:', authError)
        redirect('/signup?error=' + encodeURIComponent(authError.message))
    }

    // Create profile entry
    if (authData.user) {
        const { error: profileError } = await supabase
            .from('profiles')
            .insert({
                id: authData.user.id,
                email: authData.user.email!,
                display_name: displayName || null,
            } as any)

        if (profileError) {
            console.error('Profile creation error:', profileError)
            // Continue anyway as auth was successful
        }
    }

    redirect('/')
}
