'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function deleteCharacter(workId: string, charId: string) {
    const supabase = await createClient();
    const { error } = await supabase.from('characters').delete().eq('id', charId)
    if (error) {
        throw new Error(error.message)
    }
    revalidatePath(`/works/${workId}/characters`)
    redirect(`/works/${workId}/characters`)
}

export async function upsertCharacter(prevState: any, formData: FormData) {
    const id = formData.get('id') as string
    const workId = formData.get('workId') as string
    const name = formData.get('name') as string
    const role = formData.get('role') as string
    const notes = formData.get('notes') as string

    const traits = JSON.parse(formData.get('traits') as string || '{}')
    const appearance = JSON.parse(formData.get('appearance') as string || '{}')
    const abilities = JSON.parse(formData.get('abilities') as string || '{}')

    const payload = {
        work_id: workId,
        name,
        role,
        notes,
        traits,
        appearance,
        abilities,
        updated_at: new Date().toISOString()
    }

    let error;
    const supabase = await createClient();
    if (id) {
        const res = await supabase.from('characters').update(payload).eq('id', id)
        error = res.error
    } else {
        const res = await supabase.from('characters').insert(payload)
        error = res.error
    }

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath(`/works/${workId}/characters`)
    redirect(`/works/${workId}/characters`)
}
