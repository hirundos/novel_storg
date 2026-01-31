'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ensureProfile } from '@/lib/auth-helpers'

export async function upsertArc(formData: FormData) {
    const supabase = await createClient()
    await ensureProfile(supabase)

    const workId = formData.get('workId') as string
    const id = formData.get('id') as string | null
    const title = formData.get('title') as string
    const summary = formData.get('summary') as string
    const startChapter = formData.get('start_chapter') ? parseInt(formData.get('start_chapter') as string) : null
    const estimatedLength = formData.get('estimated_length') ? parseInt(formData.get('estimated_length') as string) : null

    const data = {
        work_id: workId,
        title,
        summary,
        start_chapter: startChapter,
        estimated_length: estimatedLength,
    }

    if (id) {
        const { error } = await supabase
            .from('story_arcs')
            .update(data)
            .eq('id', id)

        if (error) {
            console.error('Error updating arc:', error)
            throw new Error('Failed to update arc')
        }
    } else {
        const { error } = await supabase
            .from('story_arcs')
            .insert(data)

        if (error) {
            console.error('Error creating arc:', error)
            throw new Error('Failed to create arc')
        }
    }

    revalidatePath(`/works/${workId}/arcs`)
    redirect(`/works/${workId}/arcs`)
}

export async function deleteArc(workId: string, arcId: string) {
    const supabase = await createClient()
    await ensureProfile(supabase)

    const { error } = await supabase
        .from('story_arcs')
        .delete()
        .eq('id', arcId)

    if (error) {
        console.error('Error deleting arc:', error)
        throw new Error('Failed to delete arc')
    }

    revalidatePath(`/works/${workId}/arcs`)
    redirect(`/works/${workId}/arcs`)
}
