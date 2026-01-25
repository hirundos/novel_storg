import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus } from 'lucide-react';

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
        .order('start_chapter', { ascending: true }); // Order by timeline

    if (query) {
        dbQuery = dbQuery.or(`title.ilike.%${query}%,summary.ilike.%${query}%`);
    }

    const { data: arcs } = await dbQuery;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>스토리 아크</h2>
                <Link
                    href={`/works/${id}/arcs/new`}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: '#0070f3',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '4px'
                    }}
                >
                    <Plus size={16} /> 아크 추가
                </Link>
            </div>

            <Search placeholder="아크 검색..." />

            <div style={{ display: 'grid', gap: '16px' }}>
                {arcs?.map((arc) => (
                    <Link
                        key={arc.id}
                        href={`/works/${id}/arcs/${arc.id}`}
                        style={{
                            display: 'block',
                            padding: '16px',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            background: '#ffffff',
                            textDecoration: 'none'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#171717' }}>{arc.title}</span>
                            {(arc.start_chapter || arc.end_chapter) && (
                                <span style={{
                                    background: '#F0F0F0', color: '#666', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', height: 'fit-content'
                                }}>
                                    {arc.start_chapter ? `${arc.start_chapter}화` : '?'} ~ {arc.end_chapter ? `${arc.end_chapter}화` : '?'}
                                </span>
                            )}
                        </div>
                        {arc.summary && (
                            <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: '1.5' }}>{arc.summary}</p>
                        )}
                    </Link>
                ))}
                {arcs?.length === 0 && (
                    <div style={{ color: '#666', textAlign: 'center', padding: '40px' }}>
                        등록된 스토리 아크가 없습니다. 이야기의 큰 흐름을 추가해보세요.
                    </div>
                )}
            </div>
        </div>
    );
}
