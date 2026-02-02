'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import DynamicFields from '@/components/DynamicFields';
import { upsertCharacter, deleteCharacter } from './actions';
import { Trash, ArrowLeft, Save, User } from 'lucide-react';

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
            {pending ? '저장 중...' : '저장하기'}
        </button>
    );
}

export default function CharacterForm({ workId, character }: { workId: string, character?: any }) {
    const router = useRouter();
    const [traits, setTraits] = useState(character?.traits || {});
    const [appearance, setAppearance] = useState(character?.appearance || {});
    const [abilities, setAbilities] = useState(character?.abilities || {});
    const [activeTab, setActiveTab] = useState<'traits' | 'appearance' | 'abilities'>('traits');

    const tabs = [
        { id: 'traits', label: '특성 (성격 등)' },
        { id: 'appearance', label: '외형' },
        { id: 'abilities', label: '능력 / 기술' },
    ] as const;

    const handleDelete = async () => {
        if (confirm('정말로 이 등장인물을 삭제하시겠습니까?')) {
            await deleteCharacter(workId, character.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <form action={async (formData) => {
                formData.append('traits', JSON.stringify(traits));
                formData.append('appearance', JSON.stringify(appearance));
                formData.append('abilities', JSON.stringify(abilities));
                await upsertCharacter(null, formData);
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
                        {character && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    color: 'var(--destructive)', background: 'transparent', border: '1px solid var(--destructive)',
                                    padding: '8px 12px', borderRadius: '20px', cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <Trash size={18} /> 삭제
                            </button>
                        )}
                        <SubmitButton />
                    </div>
                </div>

                <div className="paper-card">
                    {/* Profile Section */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '48px' }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            borderRadius: '50%',
                            background: '#f0e9d6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#a09880',
                            border: '2px solid white',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                        }}>
                            <User size={48} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h1 style={{ marginBottom: '8px', fontSize: '1.8rem' }}>{character ? character.name : '새 인물 추가'}</h1>
                            <p style={{ color: '#888', fontStyle: 'italic' }}>캐릭터의 기본 정보와 설정을 입력하세요.</p>
                        </div>
                    </div>

                    <input type="hidden" name="workId" value={workId} />
                    {character && <input type="hidden" name="id" value={character.id} />}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '48px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label className="notebook-label">이름 *</label>
                            <input
                                name="name"
                                required
                                defaultValue={character?.name}
                                className="notebook-input"
                                placeholder="이름을 입력하세요"
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label className="notebook-label">역할</label>
                            <input
                                name="role"
                                defaultValue={character?.role}
                                className="notebook-input"
                                placeholder="주인공, 조력자, 빌런..."
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '48px' }}>
                        <label className="notebook-label">노트</label>
                        <textarea
                            name="notes"
                            defaultValue={character?.notes}
                            placeholder="캐릭터에 대한 자유로운 메모를 남겨주세요."
                            style={{
                                padding: '12px',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                minHeight: '120px',
                                background: '#fdfcf9',
                                fontFamily: 'var(--font-sans)',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    {/* Attribute Tabs */}
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginBottom: '24px',
                        borderBottom: '1px solid var(--border-color)',
                        paddingBottom: '0'
                    }}>
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id as any)}
                                style={{
                                    padding: '12px 20px',
                                    fontSize: '0.95rem',
                                    fontWeight: 600,
                                    fontFamily: 'var(--font-serif)',
                                    background: 'none',
                                    border: 'none',
                                    borderBottom: activeTab === tab.id ? '3px solid var(--primary)' : '3px solid transparent',
                                    color: activeTab === tab.id ? 'var(--primary)' : '#888',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    marginBottom: '-1px'
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div style={{ minHeight: '300px' }}>
                        {activeTab === 'traits' && (
                            <DynamicFields label="특성 (성격 등)" initialData={traits} onChange={setTraits} workId={workId} category="traits" />
                        )}
                        {activeTab === 'appearance' && (
                            <DynamicFields label="외형" initialData={appearance} onChange={setAppearance} workId={workId} category="appearance" />
                        )}
                        {activeTab === 'abilities' && (
                            <DynamicFields label="능력 / 기술" initialData={abilities} onChange={setAbilities} workId={workId} category="abilities" />
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}
