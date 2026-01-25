import { createClient } from '@/lib/supabase-server';
import { notFound } from 'next/navigation';
import ArcForm from '../arc-form';

export default async function EditArcPage({
    params,
}: {
    params: Promise<{ id: string; arcId: string }>;
}) {
    const { id: workId, arcId } = await params;
    const supabase = await createClient();

    const { data: arc } = await supabase
        .from('story_arcs')
        .select('*')
        .eq('id', arcId)
        .eq('work_id', workId)
        .single();

    if (!arc) {
        notFound();
    }

    return <ArcForm workId={workId} arc={arc} />;
}
