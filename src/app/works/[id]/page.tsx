import { createClient } from '@/lib/supabase-server';
import DeleteWorkButton from './delete-work-button';

export default async function WorkOverview({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: work } = await supabase.from('works').select('*').eq('id', id).single();

    if (!work) return null;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="paper-card">
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '1.2rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>작품 개요</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                            background: '#f0e9d6',
                            color: '#a09880',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: 600
                        }}>
                            {work.genre || '장르 미지정'}
                        </span>
                    </div>
                </div>

                <div style={{ lineHeight: '1.8' }}>
                    <h3 style={{ fontSize: '1.4rem', marginBottom: '16px', color: '#444' }}>줄거리</h3>
                    <p style={{
                        fontSize: '1.1rem',
                        color: '#555',
                        whiteSpace: 'pre-wrap',
                        padding: '20px',
                        background: '#fdfcf9',
                        borderLeft: '4px solid var(--paper-line)',
                        borderRadius: '4px'
                    }}>
                        {work.description}
                    </p>
                </div>

                <div style={{ marginTop: '60px', paddingTop: '30px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                    <form action={async () => {
                        'use server'
                        await import('../actions').then(mod => mod.deleteWork(id))
                    }}>
                        <DeleteWorkButton />
                    </form>
                </div>
            </div>
        </div>
    );
}
