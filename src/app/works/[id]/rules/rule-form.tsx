'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import DynamicFields from '@/components/DynamicFields';
import { upsertRule, deleteRule } from './actions';
import { Trash, ArrowLeft, Save, ScrollText } from 'lucide-react';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 24px',
                backgroundColor: 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: '24px',
                cursor: pending ? 'not-allowed' : 'pointer',
                opacity: pending ? 0.7 : 1,
                fontWeight: 600,
                fontSize: '0.95rem',
                boxShadow: '0 4px 10px rgba(43, 124, 238, 0.3)'
            }}
        >
            {pending ? <Save size={18} className="animate-spin" /> : <Save size={18} />}
            {pending ? '저장 중...' : '규칙 저장'}
        </button>
    );
}

export default function RuleForm({ workId, rule }: { workId: string, rule?: any }) {
    const router = useRouter();
    const [constraints, setConstraints] = useState(rule?.constraints || {});

    const handleDelete = async () => {
        if (confirm('정말로 이 규칙을 삭제하시겠습니까?')) {
            await deleteRule(workId, rule.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <form action={async (formData) => {
                formData.append('constraints', JSON.stringify(constraints));
                await upsertRule(null, formData);
            }}>
                {/* Header Actions */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '32px',
                    position: 'sticky',
                    top: '0',
                    background: 'rgba(253, 250, 243, 0.8)',
                    backdropFilter: 'blur(8px)',
                    padding: '12px 0',
                    zIndex: 10
                }}>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: '#666', fontWeight: 500
                        }}
                    >
                        <ArrowLeft size={20} /> 취소
                    </button>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        {rule && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    color: 'var(--destructive)', background: 'transparent', border: '1px solid var(--destructive)',
                                    padding: '8px 12px', borderRadius: '20px', cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Trash size={18} /> 삭제
                            </button>
                        )}
                        <SubmitButton />
                    </div>
                </div>

                <div className="paper-card">
                    {/* Header Section */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                        <div style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '16px',
                            background: '#fdf3d7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#b08d3e',
                            boxShadow: '0 4px 10px rgba(176, 141, 62, 0.1)'
                        }}>
                            <ScrollText size={32} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h1 style={{ marginBottom: '4px', fontSize: '1.8rem' }}>{rule ? '규칙 수정' : '새 세계관 규칙'}</h1>
                            <p style={{ color: '#888', fontStyle: 'italic' }}>작품의 세계관을 구성하는 규칙을 상세히 기록하세요.</p>
                        </div>
                    </div>

                    <input type="hidden" name="workId" value={workId} />
                    {rule && <input type="hidden" name="id" value={rule.id} />}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                        <label className="notebook-label">카테고리 *</label>
                        <input
                            name="category"
                            required
                            defaultValue={rule?.category}
                            className="notebook-input"
                            placeholder="마법, 물리 법칙, 법률, 사회 구조 등..."
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
                        <label className="notebook-label">규칙 상세 내용 *</label>
                        <textarea
                            name="content"
                            required
                            defaultValue={rule?.content}
                            placeholder="규칙이 어떻게 작동하는지, 예외 사항은 무엇인지 자세히 설명하세요."
                            style={{
                                padding: '16px',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                minHeight: '200px',
                                background: '#fdfcf9',
                                fontFamily: 'var(--font-sans)',
                                lineHeight: '1.6',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    <DynamicFields
                        label="제약사항 / 한계"
                        initialData={constraints}
                        onChange={setConstraints}
                        workId={workId}
                        category="constraints"
                    />
                </div>
            </form>
        </div>
    );
}
