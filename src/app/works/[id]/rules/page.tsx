import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function RulesPage({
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
        .from('world_rules')
        .select('*')
        .eq('work_id', id)
        .order('category');

    if (query) {
        dbQuery = dbQuery.or(`content.ilike.%${query}%,category.ilike.%${query}%`);
    }

    const { data: rules } = await dbQuery;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>세계관 설정</h2>
                <Link
                    href={`/works/${id}/rules/new`}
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
                    <Plus size={16} /> 설정 추가
                </Link>
            </div>

            <Search placeholder="규칙 검색..." />

            <div style={{ display: 'grid', gap: '16px' }}>
                {rules?.map((rule) => (
                    <div
                        key={rule.id}
                        style={{
                            padding: '16px',
                            border: '1px solid #eaeaea',
                            borderRadius: '8px',
                            background: 'var(--background)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#333' }}>{rule.content}</span>
                            {rule.category && <span style={{
                                background: '#f0f0f0', color: '#666', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', height: 'fit-content'
                            }}>{rule.category}</span>}
                        </div>
                    </div>
                ))}
                {rules?.length === 0 && (
                    <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No rules found.</div>
                )}
            </div>
        </div>
    );
}
