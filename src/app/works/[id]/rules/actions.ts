'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function deleteRule(workId: string, ruleId: string) {
    const supabase = await createClient();
    const { error } = await supabase.from('world_rules').delete().eq('id', ruleId)
    if (error) {
        throw new Error(error.message)
    }
    revalidatePath(`/works/${workId}/rules`)
    redirect(`/works/${workId}/rules`)
}

export async function upsertRule(prevState: any, formData: FormData) {
    const id = formData.get('id') as string
    const workId = formData.get('workId') as string
    const category = formData.get('category') as string
    const content = formData.get('content') as string

    const constraints = JSON.parse(formData.get('constraints') as string || '{}')

    const payload = {
        work_id: workId,
        category,
        content,
        constraints,
        updated_at: new Date().toISOString()
    }

    let error;
    const supabase = await createClient();
    if (id) {
        const res = await supabase.from('world_rules').update(payload).eq('id', id)
        error = res.error
    } else {
        const res = await supabase.from('world_rules').insert(payload)
        error = res.error
    }

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath(`/works/${workId}/rules`)
    redirect(`/works/${workId}/rules`)
}
