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
import { OffsetEdge } from './OffsetEdge';
import CharacterNode from './CharacterNode';
import styles from './relationship-map.module.css';
import { Plus, Trash2, Edit2, X } from 'lucide-react';

// 커스텀 엣지 타입 등록
const edgeTypes = {
    offset: OffsetEdge,
};

const nodeTypes = {
    character: CharacterNode,
};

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
const relationTypeColors: Record<string, string> = {
    '적대': '#DC2626',
    '가족': '#7C3AED',
    '친구': '#2563EB',
    '연인': '#EC4899',
    '동료': '#16A34A',
    '스승': '#D97706',
    '제자': '#0891B2',
    '라이벌': '#EA580C',
    default: '#6B7280',
};

function getRelationColor(relationType: string | null): string {
    if (!relationType) return relationTypeColors.default;
    return relationTypeColors[relationType] || relationTypeColors.default;
}

// 양방향 관계 쌍 찾기 및 병합
interface MergedRelationship {
    id: string;
    from_character: string;
    to_character: string;
    from_name: string;
    to_name: string;
    relation_type: string | null;
    isBidirectional: boolean;
    reverseId?: string; // 반대 방향 관계 ID (삭제 시 필요)
    curveOffset?: number; // 곡선 오프셋 (다른 관계 유형일 때 겹침 방지)
}

function mergeRelationships(relationships: RelationshipWithNames[]): MergedRelationship[] {
    const merged: MergedRelationship[] = [];
    const processedIds = new Set<string>();

    for (const rel of relationships) {
        if (processedIds.has(rel.id)) continue;

        // 반대 방향 관계 찾기
        const reverse = relationships.find(
            r => r.from_character === rel.to_character &&
                r.to_character === rel.from_character &&
                !processedIds.has(r.id)
        );

        if (reverse) {
            // 같은 관계 유형이면 양방향으로 병합
            if (rel.relation_type === reverse.relation_type) {
                merged.push({
                    id: rel.id,
                    from_character: rel.from_character,
                    to_character: rel.to_character,
                    from_name: rel.from_name,
                    to_name: rel.to_name,
                    relation_type: rel.relation_type,
                    isBidirectional: true,
                    reverseId: reverse.id,
                });
                processedIds.add(rel.id);
                processedIds.add(reverse.id);
            } else {
                // 다른 관계 유형이면 각각 표시 (곡선으로 겹침 방지)
                // 중요: 둘 다 양수 값을 주어야 각자의 진행 방향 기준 '오른쪽'으로 휘어서 서로 갈라짐 (우측 통행)
                merged.push({
                    id: rel.id,
                    from_character: rel.from_character,
                    to_character: rel.to_character,
                    from_name: rel.from_name,
                    to_name: rel.to_name,
                    relation_type: rel.relation_type,
                    isBidirectional: false,
                    curveOffset: 40,
                });
                merged.push({
                    id: reverse.id,
                    from_character: reverse.from_character,
                    to_character: reverse.to_character,
                    from_name: reverse.from_name,
                    to_name: reverse.to_name,
                    relation_type: reverse.relation_type,
                    isBidirectional: false,
                    curveOffset: 40,
                });
                processedIds.add(rel.id);
                processedIds.add(reverse.id);
            }
        } else {
            // 단방향 관계
            merged.push({
                id: rel.id,
                from_character: rel.from_character,
                to_character: rel.to_character,
                from_name: rel.from_name,
                to_name: rel.to_name,
                relation_type: rel.relation_type,
                isBidirectional: false,
            });
            processedIds.add(rel.id);
        }
    }

    return merged;
}

export default function RelationshipMap({ workId, characters, relationships }: RelationshipMapProps) {
    const [showForm, setShowForm] = useState(false);
    const [selectedRelationship, setSelectedRelationship] = useState<RelationshipWithNames | null>(null);

    // 엣지 클릭 시 컨텍스트 메뉴
    const [contextMenu, setContextMenu] = useState<{
        x: number;
        y: number;
        edgeId: string;
        reverseId?: string;
        relationship: RelationshipWithNames;
    } | null>(null);

    // 양방향 관계 병합
    const mergedRelationships = useMemo(() => mergeRelationships(relationships), [relationships]);

    // 노드 생성
    const createNodes = useCallback((): Node[] => {
        const centerX = 400;
        const centerY = 300;
        const radius = Math.min(250, 80 * characters.length);

        return characters.map((char, index) => {
            const angle = (2 * Math.PI * index) / characters.length - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            return {
                id: char.id,
                type: 'character',
                position: { x, y },
                data: {
                    label: char.name,
                    role: char.role
                },
            };
        });
    }, [characters]);

    // 엣지 생성 (양방향 관계는 하나로 표시, 다른 유형은 곡선으로 분리)
    const createEdges = useCallback((): Edge[] => {
        return mergedRelationships.map((rel) => {
            let sourceHandle = 'bottom';
            let targetHandle = 'top';

            // 단방향 관계일 때만 핸들 위치 결정 로직 적용
            if (!rel.isBidirectional) {
                const fromNode = nodes.find(n => n.id === rel.from_character);
                const toNode = nodes.find(n => n.id === rel.to_character);

                if (fromNode && toNode && fromNode.position && toNode.position) {
                    const dy = toNode.position.y - fromNode.position.y;
                    const dx = toNode.position.x - fromNode.position.x;

                    // 노드 간의 상대적 위치에 따라 핸들 결정
                    if (Math.abs(dx) > Math.abs(dy)) { // 주로 좌우 관계
                        if (dx > 0) { // toNode가 fromNode의 오른쪽에 있음
                            sourceHandle = 'right';
                            targetHandle = 'left';
                        } else { // toNode가 fromNode의 왼쪽에 있음
                            sourceHandle = 'left';
                            targetHandle = 'right';
                        }
                    } else { // 주로 상하 관계
                        if (dy > 0) { // toNode가 fromNode의 아래에 있음
                            sourceHandle = 'bottom';
                            targetHandle = 'top';
                        } else { // toNode가 fromNode의 위에 있음
                            sourceHandle = 'top';
                            targetHandle = 'bottom';
                        }
                    }
                }
            }

            return {
                id: rel.id,
                source: rel.from_character,
                target: rel.to_character,
                sourceHandle: rel.isBidirectional ? undefined : sourceHandle,
                targetHandle: rel.isBidirectional ? undefined : targetHandle,
                // 다른 유형의 양방향이면 커스텀 오프셋 엣지 사용
                type: rel.curveOffset ? 'offset' : 'default',
                label: rel.isBidirectional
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
                    strokeWidth: rel.isBidirectional ? 3 : 2,
                    cursor: 'pointer',
                },
                // 양방향이면 양쪽 화살표
                markerStart: rel.isBidirectional ? {
                    type: MarkerType.ArrowClosed,
                    color: getRelationColor(rel.relation_type),
                } : undefined,
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: getRelationColor(rel.relation_type),
                },
                data: {
                    ...rel,
                    color: getRelationColor(rel.relation_type),
                    // 원본 관계 데이터 찾기
                    originalRelationship: relationships.find(r => r.id === rel.id)
                } as Record<string, unknown>,
            };
        });
    }, [mergedRelationships, relationships]);

    const [nodes, setNodes, onNodesChange] = useNodesState(createNodes());
    const [edges, setEdges, onEdgesChange] = useEdgesState(createEdges());

    // props 변경 시 그래프 업데이트
    useEffect(() => {
        setNodes(createNodes());
    }, [characters, createNodes, setNodes]);

    useEffect(() => {
        setEdges(createEdges());
    }, [relationships, createEdges, setEdges, nodes]); // nodes 의존성 추가

    const onConnect = useCallback(
        (params: Connection) => {
            if (params.source && params.target && params.source !== params.target) {
                setSelectedRelationship(null);
                setShowForm(true);
            }
        },
        []
    );

    // 엣지 클릭 시 컨텍스트 메뉴 표시
    const handleEdgeClick = useCallback(
        (event: React.MouseEvent, edge: Edge) => {
            event.preventDefault();
            const data = edge.data as Record<string, unknown>;
            const originalRel = data.originalRelationship as RelationshipWithNames;
            const reverseId = data.reverseId as string | undefined;

            if (originalRel) {
                setContextMenu({
                    x: event.clientX,
                    y: event.clientY,
                    edgeId: edge.id,
                    reverseId,
                    relationship: originalRel,
                });
            }
        },
        []
    );

    // 컨텍스트 메뉴 닫기
    const closeContextMenu = useCallback(() => {
        setContextMenu(null);
    }, []);

    // 엣지에서 수정
    const handleEditFromContext = useCallback(() => {
        if (contextMenu) {
            setSelectedRelationship(contextMenu.relationship);
            setShowForm(true);
            setContextMenu(null);
        }
    }, [contextMenu]);

    // 엣지에서 삭제
    const handleDeleteFromContext = async () => {
        if (!contextMenu) return;
        if (!confirm('이 관계를 삭제하시겠습니까?')) {
            setContextMenu(null);
            return;
        }

        try {
            // 메인 관계 삭제
            await deleteRelationship(workId, contextMenu.edgeId);

            // 양방향인 경우 반대 관계도 삭제
            if (contextMenu.reverseId) {
                await deleteRelationship(workId, contextMenu.reverseId);
            }

            setContextMenu(null);
        } catch (error) {
            console.error('Failed to delete relationship:', error);
            alert('관계 삭제에 실패했습니다.');
        }
    };

    // 관계 목록에서 삭제
    const handleDeleteRelationship = async (relationshipId: string, reverseId?: string) => {
        if (!confirm('이 관계를 삭제하시겠습니까?')) return;

        try {
            await deleteRelationship(workId, relationshipId);
            if (reverseId) {
                await deleteRelationship(workId, reverseId);
            }
        } catch (error) {
            console.error('Failed to delete relationship:', error);
            alert('관계 삭제에 실패했습니다.');
        }
    };

    const handleFormClose = () => {
        setShowForm(false);
        setSelectedRelationship(null);
    };

    // 배경 클릭 시 컨텍스트 메뉴 닫기
    useEffect(() => {
        const handleClickOutside = () => setContextMenu(null);
        if (contextMenu) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [contextMenu]);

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
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onEdgeClick={handleEdgeClick}
                    fitView
                    className={styles.flow}
                    attributionPosition="bottom-left"
                >
                    <Controls />
                    <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#ddd" />
                </ReactFlow>
            </div>

            {/* 엣지 컨텍스트 메뉴 */}
            {contextMenu && (
                <div
                    className={styles.contextMenu}
                    style={{
                        position: 'fixed',
                        left: contextMenu.x,
                        top: contextMenu.y,
                        zIndex: 1000,
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button onClick={handleEditFromContext} className={styles.contextMenuItem}>
                        <Edit2 size={14} /> 수정
                    </button>
                    <button onClick={handleDeleteFromContext} className={styles.contextMenuItemDanger}>
                        <Trash2 size={14} /> 삭제
                    </button>
                    <button onClick={closeContextMenu} className={styles.contextMenuItem}>
                        <X size={14} /> 닫기
                    </button>
                </div>
            )}

            {/* 관계 목록 */}
            <div className={styles.relationshipList}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>관계 목록</h3>
                {mergedRelationships.length === 0 ? (
                    <p style={{ color: '#888', fontSize: '0.9rem' }}>
                        등록된 관계가 없습니다. &quot;관계 추가&quot; 버튼을 눌러 관계를 추가하세요.
                    </p>
                ) : (
                    <ul className={styles.listContainer}>
                        {mergedRelationships.map((rel) => (
                            <li key={rel.id} className={styles.listItem}>
                                <div className={styles.listContent}>
                                    <span className={styles.characterName}>{rel.from_name}</span>
                                    <span
                                        className={styles.relationType}
                                        style={{ color: getRelationColor(rel.relation_type) }}
                                    >
                                        {rel.isBidirectional ? '↔' : '→'} {rel.relation_type || '관계'} {rel.isBidirectional ? '↔' : '→'}
                                    </span>
                                    <span className={styles.characterName}>{rel.to_name}</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteRelationship(rel.id, rel.reverseId)}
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
