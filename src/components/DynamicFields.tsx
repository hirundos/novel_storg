'use client';

import { Plus, X, LayoutTemplate, Save, Trash2, Check, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getTemplates, saveTemplate, deleteTemplate, AttributeTemplate } from '@/actions/template-actions';

interface KeyValue {
    key: string;
    value: string;
}

interface DynamicFieldsProps {
    label: string;
    initialData: Record<string, any>;
    onChange: (data: Record<string, string>) => void;
    workId?: string;
    category?: string;
}

export default function DynamicFields({ label, initialData, onChange, workId, category }: DynamicFieldsProps) {
    const [fields, setFields] = useState<KeyValue[]>([]);

    // Template states
    const [showTemplates, setShowTemplates] = useState(false);
    const [templates, setTemplates] = useState<AttributeTemplate[]>([]);
    const [loadingTemplates, setLoadingTemplates] = useState(false);
    const [newTemplateName, setNewTemplateName] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (initialData) {
            const mapped = Object.entries(initialData).map(([key, value]) => ({
                key,
                value: String(value)
            }));
            setFields(mapped);
        }
    }, [initialData]); // Careful: initialData reference might change if parent updates it unnecessarily.
    // Assuming initialData is stable or we want to reflect parent changes.

    useEffect(() => {
        if (showTemplates && workId && category) {
            loadTemplates();
        }
    }, [showTemplates, workId, category]);

    const loadTemplates = async () => {
        setLoadingTemplates(true);
        try {
            const data = await getTemplates(workId!, category!);
            setTemplates(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingTemplates(false);
        }
    };

    const updateParent = (newFields: KeyValue[]) => {
        const obj = newFields.reduce((acc, curr) => {
            if (curr.key) acc[curr.key] = curr.value;
            return acc;
        }, {} as Record<string, string>);
        onChange(obj);
    };

    const handleAdd = () => {
        const newFields = [...fields, { key: '', value: '' }];
        setFields(newFields);
        // We don't necessarily update parent on Add (empty), but consistent behavior is better.
        // Let's not update parent until content is typed? Or consistent. Existing code didn't update parent on Add.
        // Wait, existing code had: handleAdd { setFields(newFields) } // no updateParent.
        // But handleRemove called updateParent.
    };

    const handleRemove = (index: number) => {
        const newFields = fields.filter((_, i) => i !== index);
        setFields(newFields);
        updateParent(newFields);
    };

    const handleChange = (index: number, field: 'key' | 'value', val: string) => {
        const newFields = [...fields];
        newFields[index][field] = val;
        setFields(newFields);
        updateParent(newFields);
    };

    // Template handlers
    const handleSaveTemp = async () => {
        if (!newTemplateName.trim()) return;
        setSaving(true);
        try {
            const content = fields.reduce((acc, curr) => {
                if (curr.key) acc[curr.key] = curr.value;
                return acc;
            }, {} as Record<string, string>);
            await saveTemplate(workId!, category!, newTemplateName, content);
            setNewTemplateName('');
            await loadTemplates();
        } catch (e) {
            alert('템플릿 저장 중 오류가 발생했습니다.');
        } finally {
            setSaving(false);
        }
    };

    const handleLoadTemp = (template: AttributeTemplate) => {
        if (!confirm('현재 입력된 내용이 템플릿으로 대체됩니다. 계속하시겠습니까?')) return;

        const newFields = Object.entries(template.content).map(([key, value]) => ({
            key,
            value: String(value) // Convert value to string just in case
        }));
        setFields(newFields);
        updateParent(newFields);
        setShowTemplates(false);
    };

    const handleDeleteTemp = async (id: string) => {
        if (!confirm('정말 이 템플릿을 삭제하시겠습니까?')) return;
        try {
            await deleteTemplate(id);
            await loadTemplates();
        } catch (e) {
            alert('삭제 실패');
        }
    };

    return (
        <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ display: 'block', fontWeight: 500 }}>{label}</label>
                {(workId && category) && (
                    <button
                        type="button"
                        onClick={() => setShowTemplates(!showTemplates)}
                        style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', padding: '4px 8px', borderRadius: '4px', border: '1px solid #ddd', background: showTemplates ? '#eee' : 'white', cursor: 'pointer' }}
                    >
                        <LayoutTemplate size={14} />
                        템플릿 {showTemplates ? '닫기' : '열기'}
                    </button>
                )}
            </div>

            {/* Template Manager UI */}
            {showTemplates && (
                <div style={{ marginBottom: '12px', padding: '12px', background: '#f9f9f9', borderRadius: '6px', border: '1px solid #eee' }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                        <input
                            placeholder="새 템플릿 이름 (예: 판타지 주인공)"
                            value={newTemplateName}
                            onChange={(e) => setNewTemplateName(e.target.value)}
                            style={{ flex: 1, padding: '6px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '0.9rem' }}
                        />
                        <button
                            type="button"
                            onClick={handleSaveTemp}
                            disabled={saving || !newTemplateName}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#333', color: 'white', border: 'none', padding: '0 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} 저장
                        </button>
                    </div>

                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {loadingTemplates ? (
                            <div style={{ padding: '10px', textAlign: 'center', color: '#888' }}><Loader2 className="animate-spin inline" size={16} /> 불러오는 중...</div>
                        ) : templates.length === 0 ? (
                            <div style={{ padding: '10px', textAlign: 'center', color: '#888', fontSize: '0.9rem' }}>저장된 템플릿이 없습니다.</div>
                        ) : (
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                {templates.map(t => (
                                    <li key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #eee' }}>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t.name}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <button
                                                type="button"
                                                onClick={() => handleLoadTemp(t)}
                                                style={{ fontSize: '0.8rem', padding: '2px 6px', background: '#0070f3', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                            >
                                                불러오기
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteTemp(t.id)}
                                                style={{ color: '#888', background: 'none', border: 'none', cursor: 'pointer' }}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}

            {fields.map((item, index) => (
                <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                        placeholder="항목 (예: 나이, 별명)"
                        value={item.key}
                        onChange={(e) => handleChange(index, 'key', e.target.value)}
                        style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <input
                        placeholder="내용"
                        value={item.value}
                        onChange={(e) => handleChange(index, 'value', e.target.value)}
                        style={{ flex: 2, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <button
                        type="button"
                        onClick={() => handleRemove(index)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}
                    >
                        <X size={16} />
                    </button>
                </div>
            ))}
            <button
                type="button"
                onClick={handleAdd}
                style={{
                    display: 'flex', alignItems: 'center', gap: '4px',
                    color: '#0070f3', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem'
                }}
            >
                <Plus size={16} /> 항목 추가
            </button>
        </div>
    );
}
