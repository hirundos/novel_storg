'use client';

import { Book, RefreshCw, Plus, ChevronDown } from 'lucide-react';
import type { Chapter } from '@/actions/chapter-actions';

interface ContextHeaderProps {
    chapters?: Chapter[];
    currentChapter?: Chapter;
    onChapterSelect?: (chapterId: string) => void;
    onCreateChapter?: () => void;
    workTitle?: string;
    onSync?: () => void;
    isSyncing?: boolean;
}

export default function ContextHeader({
    chapters = [],
    currentChapter,
    onChapterSelect,
    onCreateChapter,
    workTitle = "작품 제목",
    onSync,
    isSyncing
}: ContextHeaderProps) {
    return (
        <header className="px-6 py-3 bg-white/80 backdrop-blur-sm border-b border-gray-100 flex items-center justify-between">
            {/* Left: Work Info & Chapter Selector */}
            <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                    <Book size={16} className="text-gray-400" />
                    <span className="text-sm font-medium">{workTitle}</span>
                </div>
                <span className="text-gray-300">/</span>

                {/* Chapter Selector */}
                <div className="relative group">
                    <button className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 hover:text-gray-700 transition-colors">
                        {currentChapter ? currentChapter.title : '에피소드 선택'}
                        <ChevronDown size={14} className="text-gray-400" />
                    </button>

                    {/* Dropdown Menu */}
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-100 shadow-lg rounded-lg overflow-hidden hidden group-hover:block z-50">
                        <div className="max-h-60 overflow-y-auto py-1">
                            {chapters.map(chapter => (
                                <button
                                    key={chapter.id}
                                    onClick={() => onChapterSelect?.(chapter.id)}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between
                                        ${currentChapter?.id === chapter.id ? 'bg-amber-50 text-amber-900 font-medium' : 'text-gray-700'}
                                    `}
                                >
                                    <span>{chapter.title}</span>
                                    {currentChapter?.id === chapter.id && <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                                </button>
                            ))}
                        </div>
                        <div className="border-t border-gray-100 p-1">
                            <button
                                onClick={onCreateChapter}
                                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            >
                                <Plus size={12} />
                                새 에피소드 작성
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Sync Button */}
            {onSync && (
                <button
                    onClick={onSync}
                    disabled={isSyncing}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                >
                    <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                    {isSyncing ? "동기화 중..." : "설정 동기화"}
                </button>
            )}
        </header>
    );
}
