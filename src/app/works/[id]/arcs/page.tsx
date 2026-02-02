import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus, BookOpen } from 'lucide-react';

export default async function ArcsPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ query?: string }>;
}) {
    const { id } = await params;
    const { query } = await searchParams;

    const supabase = await createClient();
    let dbQuery = supabase
        .from('story_arcs')
        .select('*')
        .eq('work_id', id)
        .order('sort_order', { ascending: true })
        .order('start_chapter', { ascending: true });

    if (query) {
        dbQuery = dbQuery.or(`title.ilike.%${query}%,summary.ilike.%${query}%`);
    }

    const { data: arcs } = await dbQuery;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', minHeight: '80vh' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>스토리 아크</h2>
                <p style={{ color: '#888', fontStyle: 'italic' }}>이야기의 큰 흐름과 에피소드를 구조화하세요.</p>
            </div>

            <div style={{ marginBottom: '40px' }}>
                <Search placeholder="아크 제목이나 내용 검색..." />
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
                {(() => {
                    let currentChapter = 1;
                    return arcs?.map((arc) => {
                        const start = arc.start_chapter || currentChapter;
                        const length = arc.estimated_length || 0;
                        const end = length > 0 ? start + length - 1 : (arc.end_chapter || start);
                        const hasRange = length > 0 || (arc.end_chapter && arc.end_chapter >= start);

                        if (hasRange) {
                            currentChapter = end + 1;
                        }

                        return (
                            <Link
                                key={arc.id}
                                href={`/works/${id}/arcs/${arc.id}`}
                                className="paper-card"
                                style={{ display: 'block', textDecoration: 'none', cursor: 'pointer' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <span style={{ fontWeight: 700, fontSize: '1.2rem', color: '#333', fontFamily: 'var(--font-serif)' }}>{arc.title}</span>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        {arc.estimated_length && (
                                            <span style={{
                                                background: '#f0f0f0',
                                                color: '#555',
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                border: '1px solid #ddd'
                                            }}>
                                                {arc.estimated_length}화
                                            </span>
                                        )}
                                        <span style={{
                                            background: '#fdf3d7',
                                            color: '#b08d3e',
                                            padding: '4px 10px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            border: '1px solid #e0d8c3'
                                        }}>
                                            {hasRange ? `${start} ~ ${end}화` : '미정'}
                                        </span>
                                    </div>
                                </div>
                                {arc.summary && (
                                    <p style={{ color: '#666', fontSize: '0.95rem', lineHeight: '1.6', fontFamily: 'var(--font-sans)' }}>{arc.summary}</p>
                                )}
                            </Link>
                        );
                    });
                })()}

                {arcs?.length === 0 && (
                    <div className="empty-state">
                        <BookOpen size={64} className="empty-state-icon" />
                        <p className="empty-state-title">등록된 스토리 아크가 없습니다.</p>
                        <p className="empty-state-description">이야기의 큰 흐름을 추가해보세요.</p>
                    </div>
                )}
            </div>

            {/* Floating Action Button */}
            <Link href={`/works/${id}/arcs/new`} className="fab">
                <Plus size={24} /> <span>아크 추가</span>
            </Link>
        </div>
    );
}
