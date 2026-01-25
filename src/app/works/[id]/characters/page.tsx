import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function CharactersPage({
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
        .from('characters')
        .select('id, name, role, notes')
        .eq('work_id', id)
        .order('name');

    if (query) {
        dbQuery = dbQuery.or(`name.ilike.%${query}%,notes.ilike.%${query}%`);
    }

    const { data: characters } = await dbQuery;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>등장인물</h2>
                <Link
                    href={`/works/${id}/characters/new`}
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
                    <Plus size={16} /> 인물 추가
                </Link>
            </div>

            <Search placeholder="인물 검색..." />

            <div style={{ display: 'grid', gap: '16px' }}>
                {characters?.map((char) => (
                    <Link
                        key={char.id}
                        href={`/works/${id}/characters/${char.id}`}
                        style={{
                            display: 'block',
                            padding: '16px',
                            border: '1px solid #eaeaea',
                            borderRadius: '8px',
                            background: 'var(--background)'
                        }}
                    >
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{char.name}</div>
                        {char.role && <div style={{ color: '#666', fontSize: '0.9rem' }}>{char.role}</div>}
                        {char.notes && <div style={{ color: '#888', fontSize: '0.85rem', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{char.notes}</div>}
                    </Link>
                ))}
                {characters?.length === 0 && (
                    <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No characters found.</div>
                )}
            </div>
        </div>
    );
}
