'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createWork(formData: FormData) {
    const title = formData.get('title') as string
    const genre = formData.get('genre') as string
    const description = formData.get('description') as string

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Not authenticated')
    }

    // Ensure profile exists before creating work (fixes FK constraint error)
    const { ensureProfile } = await import('@/lib/auth-helpers')
    await ensureProfile(supabase)

    const { error } = await supabase.from('works').insert({
        title,
        genre,
        description,
        user_id: user.id
    })

    if (error) {
        console.error(error)
        throw new Error('Failed to create work')
    }

    revalidatePath('/')
    redirect('/')
}

export async function deleteWork(workId: string) {
    const supabase = await createClient()

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Verify ownership
    const { data: work } = await supabase
        .from('works')
        .select('user_id')
        .eq('id', workId)
        .single()

    if (!work || work.user_id !== user.id) {
        throw new Error('Not authorized to delete this work')
    }

    // Delete work (Saved foreign keys will cascade delete related data)
    const { error } = await supabase
        .from('works')
        .delete()
        .eq('id', workId)

    if (error) {
        console.error('Error deleting work:', error)
        throw new Error('Failed to delete work')
    }

    revalidatePath('/')
    redirect('/')
}
