'use client';

import { Plus, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface KeyValue {
    key: string;
    value: string;
}

interface DynamicFieldsProps {
    label: string;
    initialData: Record<string, any>;
    onChange: (data: Record<string, string>) => void;
}

export default function DynamicFields({ label, initialData, onChange }: DynamicFieldsProps) {
    const [fields, setFields] = useState<KeyValue[]>([]);

    useEffect(() => {
        if (initialData) {
            const mapped = Object.entries(initialData).map(([key, value]) => ({
                key,
                value: String(value)
            }));
            setFields(mapped);
        }
    }, []); // Run once on mount if initialData is stable, or use deep compare. 
    // Simplified: assume initialData passed once.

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
        // Don't update parent yet, wait for input? Or update immediately.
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

    return (
        <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontWeight: 500, marginBottom: '8px' }}>{label}</label>
            {fields.map((item, index) => (
                <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                        placeholder="Key (e.g. Age)"
                        value={item.key}
                        onChange={(e) => handleChange(index, 'key', e.target.value)}
                        style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <input
                        placeholder="Value"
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
                <Plus size={16} /> Add Field
            </button>
        </div>
    );
}
