'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import DynamicFields from '@/components/DynamicFields';
import { upsertCharacter, deleteCharacter } from './actions';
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
            {pending ? '저장 중...' : '저장하기'}
        </button>
    );
}

export default function CharacterForm({ workId, character }: { workId: string, character?: any }) {
    const [traits, setTraits] = useState(character?.traits || {});
    const [appearance, setAppearance] = useState(character?.appearance || {});
    const [abilities, setAbilities] = useState(character?.abilities || {});

    const handleDelete = async () => {
        if (confirm('정말로 이 등장인물을 삭제하시겠습니까?')) {
            await deleteCharacter(workId, character.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h1>{character ? '인물 수정' : '새 인물 추가'}</h1>
                {character && (
                    <button onClick={handleDelete} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>
                        <Trash size={20} />
                    </button>
                )}
            </div>

            <form action={(formData) => {
                formData.append('traits', JSON.stringify(traits));
                formData.append('appearance', JSON.stringify(appearance));
                formData.append('abilities', JSON.stringify(abilities));
                return upsertCharacter(null, formData);
            }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
                <input type="hidden" name="workId" value={workId} />
                {character && <input type="hidden" name="id" value={character.id} />}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>이름 *</label>
                    <input name="name" required defaultValue={character?.name} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>역할</label>
                    <input name="role" defaultValue={character?.role} placeholder="주인공, 조력자, 빌런..." style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>노트</label>
                    <textarea name="notes" defaultValue={character?.notes} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '100px' }} />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

                <DynamicFields label="특성 (성격 등)" initialData={traits} onChange={setTraits} workId={workId} category="traits" />
                <DynamicFields label="외형" initialData={appearance} onChange={setAppearance} workId={workId} category="appearance" />
                <DynamicFields label="능력 / 기술" initialData={abilities} onChange={setAbilities} workId={workId} category="abilities" />

                <div style={{ marginTop: '20px' }}>
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
