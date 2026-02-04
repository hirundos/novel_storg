'use client';

import { useState, useEffect, useCallback } from 'react';
import ContextHeader from './ContextHeader';
import TipTapEditor from './TipTapEditor';
import AICommandBar from './AICommandBar';
import { embedWorkData } from '@/actions/embedding-actions';
import { getChapters, createChapter, saveChapter, type Chapter } from '@/actions/chapter-actions';

interface FocusLayoutProps {
    workId: string;
}

export default function FocusLayout({ workId }: FocusLayoutProps) {
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
    const [content, setContent] = useState('');
    const [syncing, setSyncing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Initial Load
    useEffect(() => {
        loadChapters();
    }, [workId]);

    const loadChapters = async () => {
        try {
            const data = await getChapters(workId);
            setChapters(data);
            if (data.length > 0) {
                // Determine which to select? Default to first or last edited? 
                // Simple: First one for now.
                setCurrentChapter(data[0]);
                setContent(data[0].draft_content || '');
            } else {
                // If no chapters, create one automatically? Or show empty state?
                // Let's create the first chapter if none exist.
                const newChapter = await createChapter(workId);
                setChapters([newChapter]);
                setCurrentChapter(newChapter);
                setContent('');
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateChapter = async () => {
        try {
            const newChapter = await createChapter(workId);
            setChapters(prev => [...prev, newChapter]);
            setCurrentChapter(newChapter);
            setContent('');
        } catch (e) {
            console.error(e);
            alert("챕터 생성 실패");
        }
    };

    const handleChapterSelect = (chapterId: string) => {
        const selected = chapters.find(c => c.id === chapterId);
        if (selected) {
            setCurrentChapter(selected);
            setContent(selected.draft_content || '');
        }
    };

    // Auto-save logic
    // We need to debounce save.
    useEffect(() => {
        if (!currentChapter) return;

        const timer = setTimeout(() => {
            if (content !== currentChapter.draft_content) {
                // Optimistic update of local state to avoid re-save loop on re-render if we depended on it?
                // No, we just trigger save.
                saveChapter(currentChapter.id, content).then(() => {
                    // Update the currentChapter in state to reflect saved content so we don't save again?
                    // Actually, 'content' is the source of truth for editor.
                    // We should update the chapters list though, so switching away doesn't lose 'draft_content' in memory if we switch back without refetch.
                    setChapters(prev => prev.map(c =>
                        c.id === currentChapter.id ? { ...c, draft_content: content } : c
                    ));
                    setCurrentChapter(prev => prev ? { ...prev, draft_content: content } : null);
                }).catch(e => console.error("Auto-save failed", e));
            }
        }, 1000); // 1 sec debounce

        return () => clearTimeout(timer);
    }, [content, currentChapter?.id]); // Depend on ID, not full object, to avoid loop, but need initial content check.


    const handleSync = async () => {
        if (!confirm("캐릭터와 세계관 설정을 AI에 동기화하시겠습니까?")) return;
        setSyncing(true);
        try {
            await embedWorkData(workId);
            alert("동기화 완료!");
        } catch (e) {
            console.error(e);
            alert("오류 발생");
        } finally {
            setSyncing(false);
        }
    };

    const handleInsertText = (text: string) => {
        setContent(prev => prev + `<p>${text}</p>`);
    };

    if (isLoading) {
        return <div className="flex items-center justify-center h-screen bg-[#fdfaf3]">Loading...</div>;
    }

    return (
        <div className="flex flex-col h-screen bg-[var(--background)]">
            {/* Header */}
            <ContextHeader
                workTitle="작품 제목" // Ideally fetch work title too
                chapters={chapters}
                currentChapter={currentChapter || undefined}
                onChapterSelect={handleChapterSelect}
                onCreateChapter={handleCreateChapter}
                onSync={handleSync}
                isSyncing={syncing}
            />

            {/* Main Editor Area */}
            <main className="flex-1 overflow-hidden flex justify-center py-8 px-4">
                {/* Paper Card */}
                <div className="w-full max-w-[720px] bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
                    <TipTapEditor
                        key={currentChapter?.id} // Remount editor on chapter switch to force content update
                        content={content}
                        onChange={setContent}
                        editorPadding="py-12 px-16"
                    />
                </div>
            </main>

            {/* AI Command Bar */}
            <AICommandBar
                workId={workId}
                onInsertText={handleInsertText}
            />
        </div>
    );
}
