import { BaseEdge, EdgeProps, EdgeLabelRenderer } from '@xyflow/react';

export function OffsetEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style,
    markerEnd,
    markerStart,
    label,
    labelStyle,
    labelBgStyle,
    labelBgPadding,
    data,
}: EdgeProps) {
    const offset = (data as any)?.curveOffset || 0;

    // 1. 두 점 사이의 중점 계산
    const centerX = (sourceX + targetX) / 2;
    const centerY = (sourceY + targetY) / 2;

    // 2. 두 점 사이의 벡터 계산
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const len = Math.sqrt(dx * dx + dy * dy);

    // 3. 법선 벡터(Normal Vector) 계산 (벡터를 90도 회전)
    // (dx, dy)의 수직 벡터는 (-dy, dx)
    let nx = 0;
    let ny = 0;
    if (len > 0) {
        nx = -dy / len;
        ny = dx / len;
    }

    // 4. 제어점(Control Point) 계산: 중점에서 법선 방향으로 offset만큼 이동
    const controlX = centerX + nx * offset;
    const controlY = centerY + ny * offset;

    // 5. 경로 단축 (화살표 가림 방지)
    // Handle Position에 따라 노드 바깥 방향으로 점을 이동시킴
    // Top: (0, -1), Bottom: (0, 1), Left: (-1, 0), Right: (1, 0)

    const getOffsetVector = (position: string): { x: number, y: number } => {
        switch (position) {
            case 'top': return { x: 0, y: -1 };
            case 'bottom': return { x: 0, y: 1 };
            case 'left': return { x: -1, y: 0 };
            case 'right': return { x: 1, y: 0 };
            default: return { x: 0, y: 0 };
        }
    };

    let finalTargetX = targetX;
    let finalTargetY = targetY;
    if (markerEnd) {
        const vec = getOffsetVector(targetPosition as string);
        const shorten = 15;
        finalTargetX = targetX + vec.x * shorten;
        finalTargetY = targetY + vec.y * shorten;
    }

    let finalSourceX = sourceX;
    let finalSourceY = sourceY;
    if (markerStart) {
        const vec = getOffsetVector(sourcePosition as string);
        const shorten = 15;
        finalSourceX = sourceX + vec.x * shorten;
        finalSourceY = sourceY + vec.y * shorten;
    }

    // 2차 베지어 곡선 경로 생성 (M: 시작점, Q: 제어점, 끝점)
    const edgePath = `M ${finalSourceX} ${finalSourceY} Q ${controlX} ${controlY} ${finalTargetX} ${finalTargetY}`;

    // 6. 라벨 위치 계산 (t=0.5 지점)
    // Quadratic Bezier 공식: (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
    // t=0.5에서의 좌표 = 0.25*P0 + 0.5*P1 + 0.25*P2
    const labelX = 0.25 * sourceX + 0.5 * controlX + 0.25 * targetX;
    const labelY = 0.25 * sourceY + 0.5 * controlY + 0.25 * targetY;

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                style={style}
                markerEnd={markerEnd}
                markerStart={markerStart}
            />
            {label && (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                            pointerEvents: 'all',
                            fontSize: labelStyle?.fontSize || 12,
                            fontWeight: labelStyle?.fontWeight || 600,
                            color: labelStyle?.fill || '#333',
                            background: (labelBgStyle as any)?.fill || '#fff',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        }}
                    >
                        {label}
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
}
