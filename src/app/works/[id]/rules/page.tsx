import { createClient } from '@/lib/supabase-server';
import Search from '@/components/Search';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function RulesPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ query?: string; category?: string }>;
}) {
    const { id } = await params;
    const { query, category } = await searchParams;

    const supabase = await createClient();

    // Fetch unique categories for chips
    const { data: categoryData } = await supabase
        .from('world_rules')
        .select('category')
        .eq('work_id', id);

    const categories = Array.from(new Set(categoryData?.map(r => r.category).filter(Boolean) || [])) as string[];

    let dbQuery = supabase
        .from('world_rules')
        .select('*')
        .eq('work_id', id)
        .order('category');

    if (query) {
        dbQuery = dbQuery.or(`content.ilike.%${query}%,category.ilike.%${query}%`);
    }

    if (category) {
        dbQuery = dbQuery.eq('category', category);
    }

    const { data: rules } = await dbQuery;

    const chipStyle = (isActive: boolean) => ({
        display: 'inline-block',
        padding: '8px 16px',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: 600,
        textDecoration: 'none',
        transition: 'all 0.2s',
        whiteSpace: 'nowrap' as const,
        border: '1px solid var(--border-color)',
        background: isActive ? 'var(--primary)' : 'rgba(255, 255, 255, 0.5)',
        color: isActive ? 'white' : '#666',
        boxShadow: isActive ? '0 4px 10px rgba(43, 124, 238, 0.3)' : 'none'
    });

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', minHeight: '80vh' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>세계관 설정</h2>
                <p style={{ color: '#888', fontStyle: 'italic' }}>작품의 물리 법칙, 마법 체계, 사회 구조 등을 정의하세요.</p>
            </div>

            <div style={{ marginBottom: '24px' }}>
                <Search placeholder="찾고 있는 규칙을 검색하세요..." />
            </div>

            {/* Category Filter Chips */}
            <div style={{
                display: 'flex',
                gap: '10px',
                overflowX: 'auto',
                paddingBottom: '12px',
                marginBottom: '32px',
                msOverflowStyle: 'none',
                scrollbarWidth: 'none'
            }}>
                <Link
                    href={`/works/${id}/rules${query ? `?query=${query}` : ''}`}
                    style={chipStyle(!category)}
                >
                    전체
                </Link>
                {categories.sort().map((cat) => (
                    <Link
                        key={cat}
                        href={`/works/${id}/rules?category=${encodeURIComponent(cat)}${query ? `&query=${query}` : ''}`}
                        style={chipStyle(category === cat)}
                    >
                        {cat}
                    </Link>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                {rules?.map((rule) => (
                    <Link
                        key={rule.id}
                        href={`/works/${id}/rules/${rule.id}`}
                        className="paper-card"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            textDecoration: 'none',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            {rule.category && (
                                <span style={{
                                    background: '#fdf3d7',
                                    color: '#b08d3e',
                                    padding: '4px 12px',
                                    borderRadius: '20px',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {rule.category}
                                </span>
                            )}
                        </div>

                        <div style={{ flex: 1 }}>
                            <h3 style={{
                                fontSize: '1.25rem',
                                color: '#333',
                                marginBottom: '12px',
                                overflow: 'hidden',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                lineHeight: '1.4'
                            }}>
                                {rule.content}
                            </h3>
                        </div>

                        {rule.constraints && Object.keys(rule.constraints).length > 0 && (
                            <div style={{
                                marginTop: '16px',
                                fontSize: '0.85rem',
                                color: '#999',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}>
                                <span style={{ opacity: 0.7 }}>📌</span> 제약사항 {Object.keys(rule.constraints).length}개
                            </div>
                        )}
                    </Link>
                ))}
            </div>

            {rules?.length === 0 && (
                <div style={{ color: '#adb5bd', textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.5)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                    <p style={{ fontSize: '1.1rem' }}>아직 등록된 규칙이 없습니다.</p>
                    <p style={{ fontSize: '0.9rem' }}>새로운 세계관 규칙을 추가해보세요.</p>
                </div>
            )}

            {/* Floating Action Button */}
            <Link
                href={`/works/${id}/rules/new`}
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
                <Plus size={24} /> <span>설정 추가</span>
            </Link>
        </div>
    );
}
