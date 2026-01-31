'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import DynamicFields from '@/components/DynamicFields';
import { upsertRule, deleteRule } from './actions';
import { Trash } from 'lucide-react';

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
            {pending ? '저장 중...' : '규칙 저장'}
        </button>
    );
}

export default function RuleForm({ workId, rule }: { workId: string, rule?: any }) {
    const [constraints, setConstraints] = useState(rule?.constraints || {});

    const handleDelete = async () => {
        if (confirm('정말로 이 규칙을 삭제하시겠습니까?')) {
            await deleteRule(workId, rule.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h1>{rule ? '규칙 수정' : '새 세계관 규칙'}</h1>
                {rule && (
                    <button onClick={handleDelete} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>
                        <Trash size={20} />
                    </button>
                )}
            </div>

            <form action={(formData) => {
                formData.append('constraints', JSON.stringify(constraints));
                return upsertRule(null, formData);
            }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
                <input type="hidden" name="workId" value={workId} />
                {rule && <input type="hidden" name="id" value={rule.id} />}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>카테고리 *</label>
                    <input name="category" required defaultValue={rule?.category} placeholder="마법, 물리 법칙, 법률..." style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>규칙 내용 *</label>
                    <textarea name="content" required defaultValue={rule?.content} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '150px' }} />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

                <DynamicFields
                    label="제약사항 / 한계"
                    initialData={constraints}
                    onChange={setConstraints}
                    workId={workId}
                    category="constraints"
                />

                <div style={{ marginTop: '20px' }}>
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
