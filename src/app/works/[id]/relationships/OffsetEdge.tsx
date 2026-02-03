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
    // 제어점(Control Point) 방향으로 끝점을 이동시켜 경로를 단축함
    // 이렇게 하면 엣지가 궤적 그대로 뒤로 물러나므로 화살표가 자연스럽게 위치함

    let finalTargetX = targetX;
    let finalTargetY = targetY;
    if (markerEnd) {
        // Target에서 Control Point 방향으로 벡터 계산
        const tdx = controlX - targetX;
        const tdy = controlY - targetY;
        const tLen = Math.sqrt(tdx * tdx + tdy * tdy);
        const shorten = 12; // 화살표 크기만큼 단축 (너무 멀지 않게 12px 조정)
        if (tLen > 0) {
            finalTargetX = targetX + (tdx / tLen) * shorten;
            finalTargetY = targetY + (tdy / tLen) * shorten;
        }
    }

    let finalSourceX = sourceX;
    let finalSourceY = sourceY;
    if (markerStart) {
        // Source에서 Control Point 방향으로 벡터 계산
        const sdx = controlX - sourceX;
        const sdy = controlY - sourceY;
        const sLen = Math.sqrt(sdx * sdx + sdy * sdy);
        const shorten = 12;
        if (sLen > 0) {
            finalSourceX = sourceX + (sdx / sLen) * shorten;
            finalSourceY = sourceY + (sdy / sLen) * shorten;
        }
    }

    // 6. 2차 베지어 곡선 경로 생성 (M: 시작점, Q: 제어점, 끝점)
    const edgePath = `M ${finalSourceX} ${finalSourceY} Q ${controlX} ${controlY} ${finalTargetX} ${finalTargetY}`;

    // 7. 라벨 위치 계산 (t=0.5 지점)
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
