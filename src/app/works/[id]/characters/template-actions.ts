'use server'

import { createClient } from '@/lib/supabase-server'

export interface AttributeTemplate {
    id: string
    work_id: string
    name: string
    category: string
    content: Record<string, string>
    created_at: string
}

export async function getTemplates(workId: string, category: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('attribute_templates')
        .select('*')
        .eq('work_id', workId)
        .eq('category', category)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching templates:', error)
        return [] // Return empty array on error to avoid breaking UI
    }
    return data as AttributeTemplate[]
}

export async function saveTemplate(workId: string, category: string, name: string, content: Record<string, string>) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('attribute_templates')
        .insert({
            work_id: workId,
            category,
            name,
            content
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as AttributeTemplate
}

export async function deleteTemplate(templateId: string) {
    const supabase = await createClient()
    const { error } = await supabase
        .from('attribute_templates')
        .delete()
        .eq('id', templateId)

    if (error) throw new Error(error.message)
    return true
}
