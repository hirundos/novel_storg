import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import styles from './relationship-map.module.css';

const CharacterNode = ({ data, selected }: NodeProps) => {
    // data.label과 data.role을 안전하게 문자열로 변환
    const label = typeof data.label === 'string' ? data.label : '';
    const role = data.role && typeof data.role === 'string' ? data.role : null;

    return (
        <div className={`${styles.characterNode} ${selected ? styles.selected : ''}`}>
            {/* 4방향 핸들 배치 (투명 처리) */}
            {/* Top */}
            <Handle type="target" position={Position.Top} id="top" style={{ top: 0, opacity: 0 }} />
            <Handle type="source" position={Position.Top} id="top" style={{ top: 0, opacity: 0 }} />

            {/* Bottom */}
            <Handle type="target" position={Position.Bottom} id="bottom" style={{ bottom: 0, opacity: 0 }} />
            <Handle type="source" position={Position.Bottom} id="bottom" style={{ bottom: 0, opacity: 0 }} />

            {/* Left */}
            <Handle type="target" position={Position.Left} id="left" style={{ left: 0, opacity: 0 }} />
            <Handle type="source" position={Position.Left} id="left" style={{ left: 0, opacity: 0 }} />

            {/* Right */}
            <Handle type="target" position={Position.Right} id="right" style={{ right: 0, opacity: 0 }} />
            <Handle type="source" position={Position.Right} id="right" style={{ right: 0, opacity: 0 }} />

            <div className={styles.nodeContent}>
                <div className={styles.nodeName}>{label}</div>
                {role && <div className={styles.nodeRole}>{role}</div>}
            </div>
        </div>
    );
};

export default CharacterNode;
