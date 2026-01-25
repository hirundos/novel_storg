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
            {pending ? 'Saving...' : 'Save Rule'}
        </button>
    );
}

export default function RuleForm({ workId, rule }: { workId: string, rule?: any }) {
    const [constraints, setConstraints] = useState(rule?.constraints || {});

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this rule?')) {
            await deleteRule(workId, rule.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h1>{rule ? 'Edit Rule' : 'New World Rule'}</h1>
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
                    <label style={{ fontWeight: 500 }}>Category *</label>
                    <input name="category" required defaultValue={rule?.category} placeholder="Magic, Physics, Law..." style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>Rule Content *</label>
                    <textarea name="content" required defaultValue={rule?.content} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '150px' }} />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

                <DynamicFields label="Constraints / Limits" initialData={constraints} onChange={setConstraints} />

                <div style={{ marginTop: '20px' }}>
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
