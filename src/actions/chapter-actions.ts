'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export type Chapter = {
    id: string
    work_id: string
    chapter_number: number
    title: string | null
    draft_content: string | null
    status: string
    created_at: string
}

export async function getChapters(workId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('chapters')
        .select('id, work_id, chapter_number, title, draft_content, status, created_at')
        .eq('work_id', workId)
        .order('chapter_number', { ascending: true })

    if (error) {
        console.error('Error fetching chapters:', error)
        return []
    }

    return data as Chapter[]
}

export async function getChapter(chapterId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('id', chapterId)
        .single()

    if (error) {
        console.error('Error fetching chapter:', error)
        return null
    }

    return data as Chapter
}

export async function createChapter(workId: string) {
    const supabase = await createClient()

    // Get the last chapter number
    const { data: lastChapter } = await supabase
        .from('chapters')
        .select('chapter_number')
        .eq('work_id', workId)
        .order('chapter_number', { ascending: false })
        .limit(1)
        .single()

    const nextNumber = (lastChapter?.chapter_number || 0) + 1

    const { data, error } = await supabase
        .from('chapters')
        .insert({
            work_id: workId,
            chapter_number: nextNumber,
            title: `제${nextNumber}화`,
            status: 'draft',
            draft_content: ''
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating chapter:', error)
        throw error
    }

    revalidatePath(`/works/${workId}/story-room`)
    return data as Chapter
}

export async function saveChapter(chapterId: string, content: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('chapters')
        .update({
            draft_content: content,
            // updated_at: new Date().toISOString() // Assuming there's an updated_at, if not skip
        })
        .eq('id', chapterId)

    if (error) {
        console.error('Error saving chapter:', error)
        throw error
    }
}

export async function deleteChapter(workId: string, chapterId: string) {
    const supabase = await createClient()
    const { error } = await supabase
        .from('chapters')
        .delete()
        .eq('id', chapterId)

    if (error) throw error

    revalidatePath(`/works/${workId}/story-room`)
}
