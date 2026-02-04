'use client';

import { useState } from 'react';
import TipTapEditor from './TipTapEditor';
import AIPanel from './AIPanel';
import { PanelLeftClose, PanelRightClose } from 'lucide-react';

interface SplitEditorProps {
    workId: string;
}

export default function SplitEditor({ workId }: SplitEditorProps) {
    const [content, setContent] = useState('');
    const [isAiOpen, setIsAiOpen] = useState(true);

    const handleInsertText = (text: string) => {
        // Simple append for now
        // Ideally TipTap has insertContentAtCursor
        // Since we don't have easy access to editor instance here without context/ref,
        // we'll append to content string. 
        // NOTE: This will reset cursor. Revisit for production.
        setContent(prev => prev + `<p>${text}</p>`);
    };

    return (
        <div className="flex h-full gap-6">
            {/* Editor Container (Stitch.Card) */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${isAiOpen ? 'mr-0' : 'mr-0'}`}>
                <div className="h-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <TipTapEditor
                        content={content}
                        onChange={setContent}
                    />
                </div>
            </div>

            {/* AI Toggle Button (Floating) */}
            {!isAiOpen && (
                <div className="absolute right-6 top-32 z-50">
                    <button
                        onClick={() => setIsAiOpen(true)}
                        className="p-3 bg-white text-gray-700 border border-gray-200 rounded-full shadow-md hover:bg-gray-50 transition-transform hover:scale-105"
                        title="Open AI Assistant"
                    >
                        <PanelLeftClose size={20} />
                    </button>
                </div>
            )}

            {/* AI Panel Container (Stitch.Surface/Card) */}
            {isAiOpen && (
                <div className="w-[400px] shrink-0 flex flex-col bg-[#f4f3ef] rounded-xl border border-gray-200/50 shadow-xl overflow-hidden animate-in slide-in-from-right-4 duration-300">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/40">
                        <span className="text-lg font-bold text-gray-800 tracking-tight">AI 어시스턴트</span>
                        <button
                            onClick={() => setIsAiOpen(false)}
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/50 rounded-full transition-colors"
                        >
                            <PanelRightClose size={18} />
                        </button>
                    </div>
                    <AIPanel
                        workId={workId}
                        onInsertText={handleInsertText}
                    />
                </div>
            )}
        </div>
    );
}
