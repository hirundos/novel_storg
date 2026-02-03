import { createClient } from '@/lib/supabase-server';
import { getRelationships } from '@/actions/relationship-actions';
import RelationshipMap from './relationship-map';
import Link from 'next/link';
import { Plus, Network } from 'lucide-react';

interface Character {
    id: string;
    name: string;
    role: string | null;
}

export default async function RelationshipsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const supabase = await createClient();

    // 작품의 모든 캐릭터 조회
    const { data: characters } = await supabase
        .from('characters')
        .select('id, name, role')
        .eq('work_id', id)
        .order('name');

    // 관계 데이터 조회
    const relationships = await getRelationships(id);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', minHeight: '80vh' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>인물 관계도</h2>
                <p style={{ color: '#888', fontStyle: 'italic' }}>
                    캐릭터들 간의 관계를 시각적으로 확인하고 관리하세요.
                </p>
            </div>

            {characters && characters.length >= 2 ? (
                <RelationshipMap
                    workId={id}
                    characters={characters as Character[]}
                    relationships={relationships}
                />
            ) : (
                <div className="empty-state">
                    <Network size={64} className="empty-state-icon" />
                    <p className="empty-state-title">
                        관계도를 만들려면 최소 2명의 인물이 필요합니다.
                    </p>
                    <p className="empty-state-description">
                        먼저 등장인물을 추가해주세요.
                    </p>
                    <Link
                        href={`/works/${id}/characters/new`}
                        className="btn"
                        style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                        <Plus size={18} /> 인물 추가하기
                    </Link>
                </div>
            )}
        </div>
    );
}
