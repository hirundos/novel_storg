import { createClient } from '@/lib/supabase-server';

export default async function WorkOverview({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: work } = await supabase.from('works').select('*').eq('id', id).single();

    if (!work) return null;

    return (
        <div>
            <div style={{ marginBottom: '20px' }}>
                <strong>장르:</strong> {work.genre || '미지정'}
            </div>
            <div>
                <strong>줄거리:</strong>
                <p style={{ marginTop: '8px', lineHeight: '1.6' }}>{work.description}</p>
            </div>
        </div>
    );
}
