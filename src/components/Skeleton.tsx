'use client';

interface SkeletonProps {
    width?: string;
    height?: string;
    className?: string;
    borderRadius?: string;
}

export function Skeleton({
    width = '100%',
    height = '20px',
    className = '',
    borderRadius = '4px'
}: SkeletonProps) {
    return (
        <div
            className={`skeleton ${className}`}
            style={{ width, height, borderRadius }}
        />
    );
}

export function SkeletonCard() {
    return (
        <div className="paper-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Skeleton width="56px" height="56px" borderRadius="50%" />
                <div style={{ flex: 1 }}>
                    <Skeleton width="60%" height="24px" />
                    <div style={{ marginTop: '8px' }}>
                        <Skeleton width="40%" height="16px" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
    return (
        <div style={{ display: 'grid', gap: '20px' }}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    width={i === lines - 1 ? '60%' : '100%'}
                    height="16px"
                />
            ))}
        </div>
    );
}
