'use client';

import { useState, useRef, useEffect } from 'react';
import { generateScene } from '@/actions/ai-actions';
import { Send, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';

interface AICommandBarProps {
    workId: string;
    onInsertText?: (text: string) => void;
}

export default function AICommandBar({ workId, onInsertText }: AICommandBarProps) {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom when messages add
    useEffect(() => {
        if (isExpanded) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isExpanded]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
    }, [input]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setLoading(true);
        setIsExpanded(true);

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
        <div className={`
            fixed bottom-0 left-0 right-0 z-50 
            transition-all duration-300 ease-out
            ${isExpanded ? 'h-[50vh]' : 'h-auto'}
            flex flex-col
        `}>
            {/* Backdrop when expanded */}
            {isExpanded && (
                <div
                    className="absolute inset-0 bg-gradient-to-t from-white via-white to-transparent -z-10"
                    style={{ top: '-20px' }}
                />
            )}

            {/* Header (Only when expanded) */}
            {isExpanded && (
                <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white/95 backdrop-blur-sm">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Sparkles size={14} className="text-amber-500" />
                        AI 어시스턴트
                    </span>
                    <button
                        onClick={() => setIsExpanded(false)}
                        className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <ChevronDown size={18} />
                    </button>
                </div>
            )}

            {/* Messages Area */}
            {isExpanded && (
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-white/95 backdrop-blur-sm">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                            <Sparkles size={32} className="mb-3 opacity-30" />
                            <p>AI에게 장면 생성이나 설정 검색을 요청하세요</p>
                        </div>
                    )}
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`
                                max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                                ${msg.role === 'user'
                                    ? 'bg-gray-900 text-white rounded-br-sm'
                                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'}
                            `}>
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                                {msg.role === 'ai' && (
                                    <div className="mt-2 pt-2 border-t border-gray-200/50 flex justify-end">
                                        <button
                                            onClick={() => onInsertText?.(msg.content)}
                                            className="text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors"
                                        >
                                            에디터에 삽입 →
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            )}

            {/* Input Bar */}
            <div className="p-4 bg-white border-t border-gray-100">
                <div className="max-w-2xl mx-auto">
                    {/* Show previous messages button */}
                    {!isExpanded && messages.length > 0 && (
                        <button
                            onClick={() => setIsExpanded(true)}
                            className="w-full mb-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 transition-colors"
                        >
                            <ChevronUp size={14} />
                            이전 대화 {messages.length}개 보기
                        </button>
                    )}

                    <div className="relative flex items-end bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-gray-300 focus-within:bg-white transition-all">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="AI에게 요청하기..."
                            className="flex-1 px-4 py-3 bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none resize-none min-h-[44px] max-h-[120px]"
                            rows={1}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || loading}
                            className="m-1.5 p-2 bg-gray-900 text-white rounded-xl disabled:opacity-30 hover:bg-black transition-all"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
