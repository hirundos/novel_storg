'use client';

import { useState } from 'react';
import { generateScene } from '@/actions/ai-actions';
import { Send, Zap, BookOpen, Loader2, Sparkles, Copy, ChevronRight } from 'lucide-react';

interface AIPanelProps {
    workId: string;
    onInsertText?: (text: string) => void;
}

export default function AIPanel({ workId, onInsertText }: AIPanelProps) {
    const [activeTab, setActiveTab] = useState<'chat' | 'context'>('chat');
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([
        { role: 'ai', content: '안녕하세요 작가님.\nAI 어시스턴트입니다.' }
    ]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const response = await generateScene(userMsg, workId);
            setMessages(prev => [...prev, { role: 'ai', content: response }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'ai', content: '오류가 발생했습니다.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#f4f3ef]">
            {/* Quick Action Chips */}
            <div className="px-4 pt-4 pb-2 flex flex-wrap gap-2">
                {['리라이트', '대화 제안', '설정 묘사'].map((action) => (
                    <button
                        key={action}
                        onClick={() => setInput(action)}
                        className="px-3 py-1.5 bg-[#408578] text-white text-xs font-bold rounded-full hover:bg-[#346e63] transition-colors shadow-sm"
                    >
                        {action}
                    </button>
                ))}
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {messages.length === 1 && (
                    <div className="flex flex-col items-center justify-center mt-12 opacity-40">
                        <Sparkles size={48} className="text-[#a09880] mb-4" />
                        <p className="text-[#a09880] text-sm font-serif italic text-center leading-relaxed">
                            작가의 영감을<br />기다리고 있습니다.
                        </p>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    idx === 0 ? null : ( // Skip greeting in chat flow for cleaner look or keep if desired
                        <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`
                            max-w-[90%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm
                            ${msg.role === 'user'
                                    ? 'bg-white text-gray-800 rounded-br-none border border-gray-100'
                                    : 'bg-[#e8e6df] text-gray-800 rounded-bl-none'}
                        `}>
                                <div className="whitespace-pre-wrap">{msg.content}</div>

                                {/* AI Action Buttons */}
                                {msg.role === 'ai' && (
                                    <div className="mt-3 pt-3 border-t border-gray-300/30 flex gap-2 justify-end">
                                        <button
                                            onClick={() => onInsertText?.(msg.content)}
                                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/50 text-xs font-medium text-gray-600 hover:bg-white hover:text-gray-900 transition-colors"
                                        >
                                            <ChevronRight size={12} />
                                            Insert
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-[#e8e6df] rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-3">
                            <Loader2 size={16} className="animate-spin text-[#408578]" />
                            <span className="text-sm text-gray-600 font-medium">생성 중...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area - Floating aesthetics */}
            <div className="p-4">
                <div className="relative group">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="AI에게 지시할 내용을 입력하세요..."
                        className="w-full resize-none rounded-xl border border-transparent bg-white p-4 pr-12 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#408578]/20 shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all min-h-[60px]"
                        rows={1}
                        style={{ minHeight: '60px', maxHeight: '120px' }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute bottom-3 right-3 p-2 text-gray-400 hover:text-[#408578] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
