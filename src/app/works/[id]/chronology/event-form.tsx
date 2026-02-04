'use client';

import { useState } from 'react';
import { upsertChronologyEvent, ChronologyEvent, deleteChronologyEvent } from '@/actions/chronology-actions';
import { useRouter } from 'next/navigation';

interface EventFormProps {
    workId: string;
    initialData?: ChronologyEvent;
    onClose: () => void;
}

export default function EventForm({ workId, initialData, onClose }: EventFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        try {
            await upsertChronologyEvent(formData);
            onClose();
        } catch (error) {
            console.error('Error saving event:', error);
            alert('이벤트를 저장하는 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete() {
        if (!initialData || !confirm('정말 삭제하시겠습니까?')) return;
        setLoading(true);
        try {
            await deleteChronologyEvent(workId, initialData.id);
            onClose();
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('이벤트를 삭제하는 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="paper-card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', fontWeight: 600 }}>
                {initialData ? '이벤트 수정' : '새 이벤트 추가'}
            </h3>
            <form action={handleSubmit}>
                <input type="hidden" name="work_id" value={workId} />
                {initialData && <input type="hidden" name="id" value={initialData.id} />}

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>시점 (표시 날짜) *</label>
                    <input
                        type="text"
                        name="display_date"
                        defaultValue={initialData?.display_date || ''}
                        placeholder="예: 제국력 15년, 탄생 이후, 고대 등"
                        required
                        className="input-field"
                        style={{ width: '100%', padding: '8px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                    />
                    <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '4px' }}>
                        순서는 목록에서 드래그하여 변경할 수 있습니다.
                    </p>
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>제목 *</label>
                    <input
                        type="text"
                        name="title"
                        defaultValue={initialData?.title}
                        required
                        className="input-field"
                        style={{ width: '100%', padding: '8px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                    />
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>설명</label>
                    <textarea
                        name="description"
                        defaultValue={initialData?.description || ''}
                        rows={4}
                        className="input-field"
                        style={{ width: '100%', padding: '8px', border: '1px solid var(--border-color)', borderRadius: '4px', resize: 'vertical' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    {initialData ? (
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={loading}
                            style={{
                                padding: '8px 16px',
                                background: '#fee2e2',
                                color: '#ef4444',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 500
                            }}
                        >
                            삭제
                        </button>
                    ) : (
                        <div />
                    )}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            style={{
                                padding: '8px 16px',
                                background: 'transparent',
                                border: '1px solid var(--border-color)',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            취소
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: '8px 24px',
                                background: 'var(--foreground)',
                                color: 'var(--background)',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 500
                            }}
                        >
                            {loading ? '저장 중...' : '저장'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
