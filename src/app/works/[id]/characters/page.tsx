import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus, User } from 'lucide-react';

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
        <div style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative', minHeight: '80vh' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>등장인물</h2>
                <p style={{ color: '#888', fontStyle: 'italic' }}>작품에 등장하는 인물들의 프로필과 특징을 관리하세요.</p>
            </div>

            <div style={{ marginBottom: '40px' }}>
                <Search placeholder="인물 이름을 검색하거나 성격을 찾아보세요..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {characters?.map((char) => (
                    <Link
                        key={char.id}
                        href={`/works/${id}/characters/${char.id}`}
                        className="paper-card"
                        style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: '16px',
                            textDecoration: 'none',
                            padding: '20px',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            background: '#f0e9d6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#a09880',
                            border: '2px solid white',
                            flexShrink: 0
                        }}>
                            <User size={28} />
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                fontWeight: 700,
                                fontSize: '1.1rem',
                                color: '#333',
                                marginBottom: '2px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}>
                                {char.name}
                            </div>
                            {char.role && (
                                <div style={{
                                    color: 'var(--primary)',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    marginBottom: '4px'
                                }}>
                                    {char.role}
                                </div>
                            )}
                            {char.notes && (
                                <div style={{
                                    color: '#888',
                                    fontSize: '0.85rem',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {char.notes}
                                </div>
                            )}
                        </div>
                    </Link>
                ))}
            </div>

            {characters?.length === 0 && (
                <div style={{
                    color: '#adb5bd',
                    textAlign: 'center',
                    padding: '60px 20px',
                    background: 'rgba(255,255,255,0.5)',
                    borderRadius: '12px',
                    border: '1px dashed var(--border-color)'
                }}>
                    <p style={{ fontSize: '1.1rem' }}>아직 등록된 인물이 없습니다.</p>
                    <p style={{ fontSize: '0.9rem' }}>새로운 등장인물을 추가해보세요.</p>
                </div>
            )}

            {/* Floating Action Button */}
            <Link
                href={`/works/${id}/characters/new`}
                style={{
                    position: 'fixed',
                    bottom: '40px',
                    right: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: 'var(--primary)',
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: '40px',
                    fontWeight: 700,
                    boxShadow: '0 8px 24px rgba(43, 124, 238, 0.4)',
                    transition: 'transform 0.2s',
                    zIndex: 100
                }}
            >
                <Plus size={24} /> <span>인물 추가</span>
            </Link>
        </div>
    );
}
