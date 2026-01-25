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
            {pending ? 'Saving...' : 'Save Character'}
        </button>
    );
}

export default function CharacterForm({ workId, character }: { workId: string, character?: any }) {
    const [traits, setTraits] = useState(character?.traits || {});
    const [appearance, setAppearance] = useState(character?.appearance || {});
    const [abilities, setAbilities] = useState(character?.abilities || {});

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this character?')) {
            await deleteCharacter(workId, character.id);
        }
    };

    return (
        <div style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h1>{character ? 'Edit Character' : 'New Character'}</h1>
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
                    <label style={{ fontWeight: 500 }}>Name *</label>
                    <input name="name" required defaultValue={character?.name} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>Role</label>
                    <input name="role" defaultValue={character?.role} placeholder="Protagonist, Villain..." style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontWeight: 500 }}>Notes</label>
                    <textarea name="notes" defaultValue={character?.notes} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '100px' }} />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

                <DynamicFields label="Traits (Personality, etc)" initialData={traits} onChange={setTraits} />
                <DynamicFields label="Appearance" initialData={appearance} onChange={setAppearance} />
                <DynamicFields label="Abilities / Skills" initialData={abilities} onChange={setAbilities} />

                <div style={{ marginTop: '20px' }}>
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
