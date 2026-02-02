'use server';

import { createClient } from '@/lib/supabase-server';
import { revalidatePath } from 'next/cache';

export async function getChapters(arcId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('arc_id', arcId)
        .order('chapter_number', { ascending: true });

    if (error) {
        console.error('Error fetching chapters:', error);
        return [];
    }

    return data;
}

export async function upsertChapter(formData: FormData) {
    const supabase = await createClient();

    const id = formData.get('id') as string;
    const workId = formData.get('workId') as string;
    const arcId = formData.get('arcId') as string;
    const chapterNumber = parseInt(formData.get('chapter_number') as string, 10);
    const title = formData.get('title') as string;
    const plotNote = formData.get('plot_note') as string;

    const data = {
        work_id: workId,
        arc_id: arcId,
        chapter_number: chapterNumber,
        title: title,
        plot_note: plotNote,
        status: 'planned' // Default status
    };

    if (id) {
        // Update
        const { error } = await supabase
            .from('chapters')
            .update(data)
            .eq('id', id);

        if (error) throw new Error(error.message);
    } else {
        // Insert
        const { error } = await supabase
            .from('chapters')
            .insert(data);

        if (error) throw new Error(error.message);
    }

    revalidatePath(`/works/${workId}/arcs/${arcId}`);
}

export async function deleteChapter(workId: string, arcId: string, chapterId: string) {
    const supabase = await createClient();

    const { error } = await supabase
        .from('chapters')
        .delete()
        .eq('id', chapterId);

    if (error) throw new Error(error.message);

    revalidatePath(`/works/${workId}/arcs/${arcId}`);
}
