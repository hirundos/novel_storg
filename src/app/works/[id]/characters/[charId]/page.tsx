import { supabase } from '@/lib/supabase';
import CharacterForm from '../character-form';
import { notFound } from 'next/navigation';

export default async function EditCharacterPage({
    params
}: {
    params: Promise<{ id: string; charId: string }>
}) {
    const { id: workId, charId } = await params;

    const { data: character } = await supabase
        .from('characters')
        .select('*')
        .eq('id', charId)
        .single();

    if (!character) {
        notFound();
    }

    return <CharacterForm workId={workId} character={character} />;
}
