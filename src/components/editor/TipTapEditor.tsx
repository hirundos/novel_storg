'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Typography from '@tiptap/extension-typography';
import { useEffect } from 'react';

interface TipTapEditorProps {
    content?: string;
    onChange?: (content: string) => void;
    editorPadding?: string;
}

export default function TipTapEditor({ content, onChange, editorPadding = 'p-12' }: TipTapEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: '이야기를 시작하세요...',
                emptyNodeClass: 'is-editor-empty',
            }),
            Typography,
        ],
        content: content,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: `prose prose-gray prose-lg max-w-none focus:outline-none min-h-[60vh] ${editorPadding} text-gray-800 leading-[2] tracking-wide selection:bg-amber-50`,
            },
        },
        onUpdate: ({ editor }) => {
            onChange?.(editor.getHTML());
        },
    });

    useEffect(() => {
        if (editor && content && content !== editor.getHTML()) {
            if (editor.getText() === '' && content) {
                editor.commands.setContent(content);
            }
        }
    }, [content, editor]);

    if (!editor) {
        return null;
    }

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Editor Canvas */}
            <div
                className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent cursor-text pb-40"
                onClick={() => editor.chain().focus().run()}
            >
                <EditorContent editor={editor} className="h-full" />
            </div>

            <style jsx global>{`
                /* Placeholder styling */
                .ProseMirror .is-editor-empty::before {
                    content: attr(data-placeholder);
                    float: left;
                    color: #d1d5db;
                    pointer-events: none;
                    height: 0;
                    font-style: italic;
                }

                /* Clean paragraph spacing */
                .ProseMirror p {
                    margin-bottom: 1.5em;
                }

                /* Elegant blockquote */
                .ProseMirror blockquote {
                    border-left: 3px solid #e5e7eb;
                    padding-left: 1.25rem;
                    margin-left: 0;
                    font-style: italic;
                    color: #6b7280;
                }

                /* First letter styling for immersion */
                .ProseMirror > p:first-child::first-letter {
                    font-size: 3.5em;
                    font-weight: 600;
                    float: left;
                    line-height: 0.8;
                    margin-right: 0.1em;
                    margin-top: 0.1em;
                    color: #374151;
                }
            `}</style>
        </div>
    );
}
