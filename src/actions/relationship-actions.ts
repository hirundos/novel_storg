'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export interface Relationship {
    id: string
    work_id: string
    from_character: string
    to_character: string
    relation_type: string | null
    notes: string | null
}

export interface RelationshipWithNames extends Relationship {
    from_name: string
    to_name: string
}

export async function getRelationships(workId: string): Promise<RelationshipWithNames[]> {
    const supabase = await createClient()

    // relationships 테이블과 characters 테이블을 조인하여 이름 가져오기
    const { data, error } = await supabase
        .from('relationships')
        .select(`
            id,
            work_id,
            from_character,
            to_character,
            relation_type,
            notes,
            from_char:characters!from_character(name),
            to_char:characters!to_character(name)
        `)
        .eq('work_id', workId)

    if (error) {
        console.error('Error fetching relationships:', error)
        throw new Error(error.message)
    }

    // 데이터 변환: 중첩된 객체를 플랫하게 변환
    return (data || []).map((rel: Record<string, unknown>) => ({
        id: rel.id as string,
        work_id: rel.work_id as string,
        from_character: rel.from_character as string,
        to_character: rel.to_character as string,
        relation_type: rel.relation_type as string | null,
        notes: rel.notes as string | null,
        from_name: (rel.from_char as { name: string })?.name || '알 수 없음',
        to_name: (rel.to_char as { name: string })?.name || '알 수 없음',
    }))
}

export async function upsertRelationship(formData: FormData) {
    const supabase = await createClient()

    const id = formData.get('id') as string | null
    const workId = formData.get('work_id') as string
    const fromCharacter = formData.get('from_character') as string
    const toCharacter = formData.get('to_character') as string
    const relationType = formData.get('relation_type') as string
    const notes = formData.get('notes') as string

    const relationshipData = {
        work_id: workId,
        from_character: fromCharacter,
        to_character: toCharacter,
        relation_type: relationType || null,
        notes: notes || null,
    }

    if (id) {
        // Update existing relationship
        const { error } = await supabase
            .from('relationships')
            .update(relationshipData)
            .eq('id', id)

        if (error) throw new Error(error.message)
    } else {
        // Create new relationship
        const { error } = await supabase
            .from('relationships')
            .insert(relationshipData)

        if (error) throw new Error(error.message)
    }

    revalidatePath(`/works/${workId}/relationships`)
    return { success: true }
}

export async function deleteRelationship(workId: string, relationshipId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('relationships')
        .delete()
        .eq('id', relationshipId)

    if (error) throw new Error(error.message)

    revalidatePath(`/works/${workId}/relationships`)
    return { success: true }
}
