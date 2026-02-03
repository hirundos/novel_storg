'use client';

import { useCallback, useState, useMemo, useEffect } from 'react';
import {
    ReactFlow,
    Node,
    Edge,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    Connection,
    MarkerType,
    BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { RelationshipWithNames, deleteRelationship } from '@/actions/relationship-actions';
import RelationshipForm from './relationship-form';
import styles from './relationship-map.module.css';
import { Plus, Trash2 } from 'lucide-react';

interface Character {
    id: string;
    name: string;
    role: string | null;
}

interface RelationshipMapProps {
    workId: string;
    characters: Character[];
    relationships: RelationshipWithNames[];
}

// 관계 유형별 색상 정의
// UX Design: 감정/관계의 의미론(Semantics)을 반영한 색상 체계
const relationTypeColors: Record<string, string> = {
    '적대': '#DC2626',     // 빨강 - 위험, 적대
    '가족': '#7C3AED',     // 보라 - 혈연, 깊은 유대
    '친구': '#2563EB',     // 파랑 - 신뢰, 우정
    '연인': '#EC4899',     // 핑크 - 사랑, 로맨스
    '동료': '#16A34A',     // 초록 - 협력, 성장
    '스승': '#D97706',     // 골드 - 지혜, 멘토링
    '제자': '#0891B2',     // 청록 - 배움, 성장
    '라이벌': '#EA580C',   // 주황 - 경쟁, 열정
    default: '#6B7280',    // 회색 - 기본/기타
};

function getRelationColor(relationType: string | null): string {
    if (!relationType) return relationTypeColors.default;
    return relationTypeColors[relationType] || relationTypeColors.default;
}

// 양방향 관계 감지
function findBidirectionalRelationships(relationships: RelationshipWithNames[]): Set<string> {
    const bidirectionalIds = new Set<string>();

    for (const rel of relationships) {
        // 반대 방향의 관계가 있는지 확인
        const reverse = relationships.find(
            r => r.from_character === rel.to_character && r.to_character === rel.from_character
        );
        if (reverse) {
            bidirectionalIds.add(rel.id);
            bidirectionalIds.add(reverse.id);
        }
    }

    return bidirectionalIds;
}

export default function RelationshipMap({ workId, characters, relationships }: RelationshipMapProps) {
    const [showForm, setShowForm] = useState(false);
    const [selectedRelationship, setSelectedRelationship] = useState<RelationshipWithNames | null>(null);

    // 양방향 관계 감지
    const bidirectionalIds = useMemo(() => findBidirectionalRelationships(relationships), [relationships]);

    // 노드 생성: 캐릭터를 원형 배치
    const createNodes = useCallback((): Node[] => {
        const centerX = 400;
        const centerY = 300;
        const radius = Math.min(250, 80 * characters.length);

        return characters.map((char, index) => {
            const angle = (2 * Math.PI * index) / characters.length - Math.PI / 2;
            return {
                id: char.id,
                type: 'default',
                position: {
                    x: centerX + radius * Math.cos(angle),
                    y: centerY + radius * Math.sin(angle),
                },
                data: {
                    label: (
                        <div className={styles.nodeContent}>
                            <div className={styles.nodeName}>{char.name}</div>
                            {char.role && <div className={styles.nodeRole}>{char.role}</div>}
                        </div>
                    ),
                },
                style: {
                    background: '#fff',
                    border: '2px solid #d0d0d0',
                    borderRadius: '12px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    minWidth: '100px',
                    textAlign: 'center' as const,
                },
            };
        });
    }, [characters]);

    // 엣지 생성: 관계를 선으로 표현
    const createEdges = useCallback((): Edge[] => {
        // 양방향 관계인 경우 하나만 표시하기 위해 처리된 쌍 추적
        const processedPairs = new Set<string>();

        return relationships.map((rel) => {
            const isBidirectional = bidirectionalIds.has(rel.id);
            const pairKey = [rel.from_character, rel.to_character].sort().join('-');

            // 양방향인 경우, 이미 처리된 쌍이면 라벨만 다르게 표시
            const alreadyProcessed = processedPairs.has(pairKey);
            if (isBidirectional) {
                processedPairs.add(pairKey);
            }

            return {
                id: rel.id,
                source: rel.from_character,
                target: rel.to_character,
                label: isBidirectional && !alreadyProcessed
                    ? `↔ ${rel.relation_type || '관계'}`
                    : (rel.relation_type || ''),
                labelStyle: {
                    fontSize: 12,
                    fontWeight: 600,
                    fill: '#333',
                },
                labelBgStyle: { fill: '#fff', fillOpacity: 0.9 },
                labelBgPadding: [4, 8] as [number, number],
                style: {
                    stroke: getRelationColor(rel.relation_type),
                    strokeWidth: isBidirectional ? 3 : 2,
                },
                // 양방향이면 양쪽 화살표, 단방향이면 끝에만 화살표
                markerStart: isBidirectional ? {
                    type: MarkerType.ArrowClosed,
                    color: getRelationColor(rel.relation_type),
                } : undefined,
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: getRelationColor(rel.relation_type),
                },
                data: { ...rel } as Record<string, unknown>,
            };
        });
    }, [relationships, bidirectionalIds]);

    const [nodes, setNodes, onNodesChange] = useNodesState(createNodes());
    const [edges, setEdges, onEdgesChange] = useEdgesState(createEdges());

    // props 변경 시 그래프 업데이트
    useEffect(() => {
        setNodes(createNodes());
    }, [characters, createNodes, setNodes]);

    useEffect(() => {
        setEdges(createEdges());
    }, [relationships, createEdges, setEdges]);

    const onConnect = useCallback(
        (params: Connection) => {
            // 새 연결이 생성되면 폼을 열어 관계 정보 입력
            if (params.source && params.target && params.source !== params.target) {
                setSelectedRelationship(null);
                setShowForm(true);
            }
        },
        []
    );

    const handleEdgeClick = useCallback(
        (_event: React.MouseEvent, edge: Edge) => {
            const rel = edge.data as unknown as RelationshipWithNames;
            if (rel && rel.id) {
                setSelectedRelationship(rel);
                setShowForm(true);
            }
        },
        []
    );

    const handleDeleteRelationship = async (relationshipId: string) => {
        if (!confirm('이 관계를 삭제하시겠습니까?')) return;

        try {
            await deleteRelationship(workId, relationshipId);
            setEdges((eds) => eds.filter((e) => e.id !== relationshipId));
        } catch (error) {
            console.error('Failed to delete relationship:', error);
            alert('관계 삭제에 실패했습니다.');
        }
    };

    const handleFormClose = () => {
        setShowForm(false);
        setSelectedRelationship(null);
    };

    return (
        <div className={styles.container}>
            {/* 범례 */}
            <div className={styles.legend}>
                <span className={styles.legendTitle}>관계 유형:</span>
                {Object.entries(relationTypeColors)
                    .filter(([key]) => key !== 'default')
                    .map(([type, color]) => (
                        <span key={type} className={styles.legendItem}>
                            <span
                                className={styles.legendColor}
                                style={{ backgroundColor: color }}
                            />
                            {type}
                        </span>
                    ))}
                <span className={styles.legendItem} style={{ marginLeft: '16px' }}>
                    <span style={{ fontWeight: 600, color: '#666' }}>↔ 양방향</span>
                </span>
            </div>

            {/* React Flow 그래프 */}
            <div className={styles.flowContainer}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onEdgeClick={handleEdgeClick}
                    fitView
                    attributionPosition="bottom-left"
                >
                    <Controls />
                    <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#ddd" />
                </ReactFlow>
            </div>

            {/* 관계 목록 */}
            <div className={styles.relationshipList}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>관계 목록</h3>
                {relationships.length === 0 ? (
                    <p style={{ color: '#888', fontSize: '0.9rem' }}>
                        등록된 관계가 없습니다. &quot;관계 추가&quot; 버튼을 눌러 관계를 추가하세요.
                    </p>
                ) : (
                    <ul className={styles.listContainer}>
                        {relationships.map((rel) => (
                            <li key={rel.id} className={styles.listItem}>
                                <div className={styles.listContent}>
                                    <span className={styles.characterName}>{rel.from_name}</span>
                                    <span
                                        className={styles.relationType}
                                        style={{ color: getRelationColor(rel.relation_type) }}
                                    >
                                        {bidirectionalIds.has(rel.id) ? '↔' : '→'} {rel.relation_type || '관계'} {bidirectionalIds.has(rel.id) ? '↔' : '→'}
                                    </span>
                                    <span className={styles.characterName}>{rel.to_name}</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteRelationship(rel.id)}
                                    className={styles.deleteButton}
                                    title="삭제"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* 관계 추가 FAB */}
            <button onClick={() => setShowForm(true)} className="fab">
                <Plus size={24} /> <span>관계 추가</span>
            </button>

            {/* 관계 추가/수정 모달 */}
            {showForm && (
                <RelationshipForm
                    workId={workId}
                    characters={characters}
                    relationship={selectedRelationship}
                    onClose={handleFormClose}
                />
            )}
        </div>
    );
}
