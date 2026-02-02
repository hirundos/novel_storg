'use client';

export default function DeleteWorkButton() {
    return (
        <button
            type="submit"
            onClick={(e) => {
                if (!confirm('정말로 이 작품을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
                    e.preventDefault();
                }
            }}
            style={{
                color: 'var(--destructive)',
                backgroundColor: 'transparent',
                border: '1px solid var(--destructive)',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem'
            }}
        >
            작품 삭제
        </button>
    );
}
