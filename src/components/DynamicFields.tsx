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
        } catch (e: any) {
            console.error(e);
            if (e.message && e.message.includes('Could not find the table')) {
                alert('템플릿 테이블이 생성되지 않았습니다. 관리자에게 문의하거나 마이그레이션을 실행해주세요.\n(docs/sql/add_attribute_templates.sql)');
            }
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
        <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="notebook-label" style={{ marginBottom: 0 }}>{label}</label>
                {(workId && category) && (
                    <button
                        type="button"
                        onClick={() => setShowTemplates(!showTemplates)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: `1px solid ${showTemplates ? 'var(--primary)' : 'var(--border-color)'}`,
                            background: showTemplates ? 'var(--primary)' : 'white',
                            cursor: 'pointer',
                            fontWeight: 600,
                            color: showTemplates ? 'white' : '#555',
                            transition: 'all 0.2s',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                    >
                        <LayoutTemplate size={16} />
                        {showTemplates ? '템플릿 닫기' : '템플릿 관리'}
                    </button>
                )}
            </div>

            {/* Template Manager UI */}
            {showTemplates && (
                <div className="paper-card" style={{ marginBottom: '20px', background: '#fffcf5' }}>

                    {/* Save Section */}
                    <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                        <h4 className="notebook-label" style={{ color: '#666' }}>새 템플릿으로 저장</h4>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                                placeholder="템플릿 이름 입력 (예: 판타지 주인공 기본)"
                                value={newTemplateName}
                                onChange={(e) => setNewTemplateName(e.target.value)}
                                className="notebook-input"
                                style={{ flex: 1, padding: '8px 4px' }}
                            />
                            <button
                                type="button"
                                onClick={handleSaveTemp}
                                disabled={saving || !newTemplateName}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    background: 'var(--primary)', color: 'white', border: 'none',
                                    padding: '0 16px', borderRadius: '8px', cursor: 'pointer',
                                    fontSize: '0.9rem', fontWeight: 600,
                                    opacity: (saving || !newTemplateName) ? 0.6 : 1,
                                    transition: 'opacity 0.2s'
                                }}
                            >
                                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 저장
                            </button>
                        </div>
                    </div>

                    {/* Load Section */}
                    <div>
                        <h4 className="notebook-label" style={{ color: '#666' }}>저장된 템플릿 목록</h4>
                        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'white' }}>
                            {loadingTemplates ? (
                                <div style={{ padding: '30px', textAlign: 'center', color: '#adb5bd' }}><Loader2 className="animate-spin inline" size={24} /> 불러오는 중...</div>
                            ) : templates.length === 0 ? (
                                <div style={{ padding: '30px', textAlign: 'center', color: '#adb5bd', fontSize: '0.95rem' }}>저장된 템플릿이 없습니다.</div>
                            ) : (
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {templates.map(t => (
                                        <li key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #f8f5ed' }}>
                                            <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#333' }}>{t.name}</span>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleLoadTemp(t)}
                                                    style={{
                                                        fontSize: '0.85rem', padding: '6px 12px',
                                                        background: 'white', color: 'var(--primary)',
                                                        border: '1px solid var(--primary)', borderRadius: '6px',
                                                        cursor: 'pointer', fontWeight: 600,
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    불러오기
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteTemp(t.id)}
                                                    style={{
                                                        color: '#fa5252', background: 'white',
                                                        border: '1px solid #ffc9c9', borderRadius: '6px',
                                                        padding: '6px', cursor: 'pointer',
                                                        transition: 'all 0.2s'
                                                    }}
                                                    title="템플릿 삭제"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {fields.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                            <input
                                placeholder="항목 (예: 나이, 별명)"
                                value={item.key}
                                onChange={(e) => handleChange(index, 'key', e.target.value)}
                                className="notebook-input"
                                style={{ fontSize: '0.95rem', fontWeight: 500 }}
                            />
                        </div>
                        <div style={{ flex: 2 }}>
                            <input
                                placeholder="내용"
                                value={item.value}
                                onChange={(e) => handleChange(index, 'value', e.target.value)}
                                className="notebook-input"
                                style={{ fontSize: '0.95rem' }}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => handleRemove(index)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#adb5bd', padding: '8px 4px', marginTop: '4px', transition: 'color 0.2s' }}
                            onMouseOver={(e) => e.currentTarget.style.color = '#fa5252'}
                            onMouseOut={(e) => e.currentTarget.style.color = '#adb5bd'}
                        >
                            <X size={18} />
                        </button>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={handleAdd}
                style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    color: 'var(--primary)', background: 'white', border: '1px dashed var(--primary)',
                    cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
                    padding: '10px 16px', borderRadius: '8px', marginTop: '16px',
                    width: '100%', justifyContent: 'center', transition: 'all 0.2s'
                }}
            >
                <Plus size={18} /> 항목 추가
            </button>
        </div>
    );
}
