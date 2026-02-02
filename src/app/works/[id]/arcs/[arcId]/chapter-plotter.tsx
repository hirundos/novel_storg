'use client';

import { useState, useEffect } from 'react';
import { getChapters, upsertChapter, deleteChapter } from './chapter-actions';
import { Database } from '@/types/database'; // Import Database type
import { Trash, ChevronDown, ChevronUp, Plus, Save } from 'lucide-react';
import { useFormStatus } from 'react-dom';

type Chapter = Database['public']['Tables']['chapters']['Row'];

function SaveButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '8px 16px',
                backgroundColor: '#000',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: pending ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem'
            }}
        >
            <Save size={16} />
            {pending ? '저장...' : '저장'}
        </button>
    );
}

function ChapterCard({ workId, arcId, chapter, onDelete }: { workId: string, arcId: string, chapter: Chapter, onDelete: (id: string) => void }) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Auto-expand if new (no title or plot)
    useEffect(() => {
        if (!chapter.title && !chapter.plot_note) {
            setIsExpanded(true);
        }
    }, [chapter]);

    const handleDelete = async () => {
        if (confirm(`${chapter.chapter_number}화를 삭제하시겠습니까?`)) {
            await deleteChapter(workId, arcId, chapter.id);
            onDelete(chapter.id);
        }
    };

    return (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px', backgroundColor: '#fff' }}>
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: '#f5f5f5',
                    cursor: 'pointer',
                    borderTopLeftRadius: '8px',
                    borderTopRightRadius: '8px',
                    borderBottom: isExpanded ? '1px solid var(--border-color)' : 'none'
                }}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600 }}>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    <span>{chapter.chapter_number}화. {chapter.title || '(제목 없음)'}</span>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(); }}
                    style={{ color: 'var(--destructive)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                    <Trash size={16} />
                </button>
            </div>

            {/* Content */}
            {isExpanded && (
                <div style={{ padding: '16px' }}>
                    <form action={async (formData) => {
                        await upsertChapter(formData);
                        // Optional: Show toast success
                    }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <input type="hidden" name="workId" value={workId} />
                        <input type="hidden" name="arcId" value={arcId} />
                        <input type="hidden" name="id" value={chapter.id} />
                        <input type="hidden" name="chapter_number" value={chapter.chapter_number} />

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#666' }}>에피소드 제목</label>
                            <input
                                name="title"
                                defaultValue={chapter.title || ''}
                                placeholder="예: 첫 번째 만남"
                                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '100%' }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#666' }}>플롯 메모 (콘티)</label>
                            <textarea
                                name="plot_note"
                                defaultValue={chapter.plot_note || ''}
                                placeholder="이 회차의 구체적인 흐름을 자유롭게 작성하세요. (대사, 지문, 장면 등)"
                                style={{
                                    padding: '12px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    width: '100%',
                                    minHeight: '200px',
                                    lineHeight: '1.6',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
                            <SaveButton />
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default function ChapterPlotter({ workId, arcId }: { workId: string, arcId: string }) {
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchChapters = async () => {
        setLoading(true);
        try {
            const data = await getChapters(arcId);
            setChapters(data);
        } catch (error) {
            console.error('Failed to load chapters:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChapters();
    }, [arcId]);

    const handleAddChapter = async () => {
        const nextNum = chapters.length > 0 ? Math.max(...chapters.map(c => c.chapter_number)) + 1 : 1;

        // Optimistic UI update or wait for server action?
        // Let's create a temp entry via server action directly to get an ID
        // Or simpler: Just render a form for "New Chapter"? 
        // Better UX: Create a skeleton record immediately so they can start editing.

        // For now, let's use a client-side fake ID or just call upsert immediately with empty data
        const formData = new FormData();
        formData.append('workId', workId);
        formData.append('arcId', arcId);
        formData.append('chapter_number', nextNum.toString());
        formData.append('title', '');
        formData.append('plot_note', '');

        await upsertChapter(formData);
        await fetchChapters(); // Refresh to get the new ID and real data
    };

    const handleDeleteFromState = (id: string) => {
        setChapters(prev => prev.filter(c => c.id !== id));
    };

    if (loading && chapters.length === 0) return <div>로딩 중...</div>;

    return (
        <div style={{ marginTop: '40px', borderTop: '2px dashed var(--border-color)', paddingTop: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>에피소드 플로터</h2>
                    <p style={{ color: '#666', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                        이 아크에 포함될 회차별 세부 내용을 구상하세요.
                    </p>
                </div>
                <button
                    onClick={handleAddChapter}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        backgroundColor: '#fff',
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 600
                    }}
                >
                    <Plus size={18} />
                    회차 추가 ({chapters.length + 1}화)
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {chapters.length === 0 ? (
                    <div style={{
                        padding: '40px',
                        textAlign: 'center',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '8px',
                        color: '#666'
                    }}>
                        아직 등록된 회차가 없습니다. '회차 추가' 버튼을 눌러 플롯을 작성해보세요.
                    </div>
                ) : (
                    chapters.map(chapter => (
                        <ChapterCard
                            key={chapter.id}
                            workId={workId}
                            arcId={arcId}
                            chapter={chapter}
                            onDelete={handleDeleteFromState}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
