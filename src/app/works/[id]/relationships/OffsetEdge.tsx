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
    const color = (data as any)?.color || style?.stroke || '#333';

    // 1. 두 점 사이의 중점 계산
    const centerX = (sourceX + targetX) / 2;
    const centerY = (sourceY + targetY) / 2;

    // 2. 법선 벡터 계산
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const len = Math.sqrt(dx * dx + dy * dy);

    let nx = 0;
    let ny = 0;
    if (len > 0) {
        nx = -dy / len;
        ny = dx / len;
    }

    // 3. 제어점(Control Point)
    const controlX = centerX + nx * offset;
    const controlY = centerY + ny * offset;

    // 4. 경로 및 화살표 위치 계산
    // 기본은 선을 끊지 않음 (shorten = 0)
    // 단, 역방향(아래->위)인 경우 Default Node 특성상 Target이 Top Handle이 되므로,
    // 화살표가 노드 상단에 묻히는 문제가 있음.
    // 이를 해결하기 위해 선을 연장(Extend)하여 노드를 관통해 하단(Bottom)처럼 보이게 만듦.
    let extendLength = 0;
    if (sourceY > targetY + 20) { // 아래에서 위로 올라가는 관계
        extendLength = 55; // 노드 높이(약 60px)만큼 연장
    }

    const shorten = -extendLength; // 음수면 선을 연장함

    let finalTargetX = targetX;
    let finalTargetY = targetY;
    let targetAngle = 0;

    // Target 화살표 (markerEnd): Control -> Target 방향
    const tdx = targetX - controlX;
    const tdy = targetY - controlY;
    targetAngle = Math.atan2(tdy, tdx) * (180 / Math.PI);

    const tLen = Math.sqrt(tdx * tdx + tdy * tdy);
    if (tLen > 0) {
        finalTargetX = targetX - (tdx / tLen) * shorten;
        finalTargetY = targetY - (tdy / tLen) * shorten;
    }

    let finalSourceX = sourceX;
    let finalSourceY = sourceY;
    let sourceAngle = 0;

    // Source 화살표 (markerStart): Source -> Control 방향의 반대 (노드를 가리켜야 함)
    const sdx = sourceX - controlX;
    const sdy = sourceY - controlY;
    // 기본 각도는 Source에서 나가는 방향(->). 화살표를 뒤집어야(<-) 하므로 +180도
    sourceAngle = Math.atan2(sdy, sdx) * (180 / Math.PI) + 180;

    const sLen = Math.sqrt(sdx * sdx + sdy * sdy);
    if (sLen > 0) {
        finalSourceX = sourceX - (sdx / sLen) * shorten;
        finalSourceY = sourceY - (sdy / sLen) * shorten;
    }

    // React Flow에 전달할 경로
    const pathSourceX = markerStart ? finalSourceX : sourceX;
    const pathSourceY = markerStart ? finalSourceY : sourceY;

    const pathTargetX = markerEnd ? finalTargetX : targetX;
    const pathTargetY = markerEnd ? finalTargetY : targetY;

    const edgePath = `M ${pathSourceX} ${pathSourceY} Q ${controlX} ${controlY} ${pathTargetX} ${pathTargetY}`;

    // 라벨 위치
    const labelX = 0.25 * sourceX + 0.5 * controlX + 0.25 * targetX;
    const labelY = 0.25 * sourceY + 0.5 * controlY + 0.25 * targetY;

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                style={style}
                // 기존 마커는 사용 안 함 (직접 그림)
                markerEnd={undefined}
                markerStart={undefined}
            />

            <EdgeLabelRenderer>
                {label && (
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
                )}

                {/* Target 화살표 */}
                {markerEnd && (
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${targetX}px, ${targetY}px) rotate(${targetAngle}deg)`,
                            pointerEvents: 'none',
                        }}
                    >
                        {/* 화살표 끝(12,6)이 중심(0,0)에 오도록 왼쪽으로 이동 */}
                        <svg width="12" height="12" viewBox="0 0 12 12" style={{ display: 'block', transform: 'translateX(-9px)' }}>
                            <path d="M0,0 L12,6 L0,12 L3,6 Z" fill={color} />
                        </svg>
                    </div>
                )}

                {/* Source 화살표 */}
                {markerStart && (
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${sourceX}px, ${sourceY}px) rotate(${sourceAngle}deg)`,
                            pointerEvents: 'none',
                        }}
                    >
                        <svg width="12" height="12" viewBox="0 0 12 12" style={{ display: 'block', transform: 'translateX(-9px)' }}>
                            <path d="M0,0 L12,6 L0,12 L3,6 Z" fill={color} />
                        </svg>
                    </div>
                )}
            </EdgeLabelRenderer>
        </>
    );
}
