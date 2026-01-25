import { supabase } from '@/lib/supabase';

export default async function WorkOverview({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { data: work } = await supabase.from('works').select('*').eq('id', id).single();

    if (!work) return null;

    return (
        <div>
            <div style={{ marginBottom: '20px' }}>
                <strong>Genre:</strong> {work.genre || 'None'}
            </div>
            <div>
                <strong>Description:</strong>
                <p style={{ marginTop: '8px', lineHeight: '1.6' }}>{work.description}</p>
            </div>
        </div>
    );
}
