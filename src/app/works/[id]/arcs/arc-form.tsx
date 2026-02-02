'use client';

import { useFormStatus } from 'react-dom';
import { upsertArc, deleteArc } from './actions';
import { Trash } from 'lucide-react';
import ChapterPlotter from './[arcId]/chapter-plotter';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            style={{
                padding: '10px 20px',
                backgroundColor: '#000',
                color: '#fff',
                border: 'none',
                borderRadius: '5px',
                cursor: pending ? 'not-allowed' : 'pointer',
                opacity: pending ? 0.7 : 1
            }}
        >
            {pending ? '저장 중...' : '아크 저장'}
        </button>
    );
}

export default function ArcForm({ workId, arc }: { workId: string, arc?: any }) {
    const handleDelete = async () => {
        if (confirm('정말로 이 아크를 삭제하시겠습니까?')) {
            await deleteArc(workId, arc.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h1>{arc ? '아크 수정' : '새 아크 추가'}</h1>
                {arc && (
                    <button onClick={handleDelete} style={{ color: 'var(--destructive)', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}>
                        <Trash size={20} />
                    </button>
                )}
            </div>

            <form action={upsertArc} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <input type="hidden" name="workId" value={workId} />
                {arc && <input type="hidden" name="id" value={arc.id} />}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 600 }}>아크 제목 *</label>
                    <input
                        name="title"
                        required
                        defaultValue={arc?.title}
                        placeholder="예: 발단, 왕도 진입편, 전쟁 서막"
                        style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontWeight: 600 }}>예상 분량 (화수)</label>
                        <input
                            name="estimated_length"
                            type="number"
                            defaultValue={arc?.estimated_length}
                            placeholder="예: 5"
                            style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontWeight: 600 }}>목표 시작 회차 (선택)</label>
                        <input
                            name="start_chapter"
                            type="number"
                            defaultValue={arc?.start_chapter}
                            placeholder="1"
                            style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 600 }}>줄거리 요약</label>
                    <textarea
                        name="summary"
                        defaultValue={arc?.summary}
                        placeholder="이 구간에서 일어나는 주요 사건을 요약하세요."
                        style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '4px', minHeight: '150px', lineHeight: '1.5' }}
                    />
                </div>

                <div style={{ marginTop: '20px' }}>
                    <SubmitButton />
                </div>
            </form>

            <div style={{ marginTop: '40px', paddingTop: '40px', borderTop: '2px dashed var(--border-color)' }}>
                {arc ? (
                    <ChapterPlotter workId={workId} arcId={arc.id} />
                ) : (
                    <div style={{
                        padding: '30px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '8px',
                        textAlign: 'center',
                        color: '#666'
                    }}>
                        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>에피소드 플로터</h3>
                        <p>아크를 먼저 저장하면 회차별 플롯을 작성할 수 있습니다.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
