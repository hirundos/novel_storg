'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertRelationship, RelationshipWithNames } from '@/actions/relationship-actions';
import styles from './relationship-map.module.css';
import { X } from 'lucide-react';

interface Character {
    id: string;
    name: string;
    role: string | null;
}

interface RelationshipFormProps {
    workId: string;
    characters: Character[];
    relationship: RelationshipWithNames | null;
    onClose: () => void;
}

const RELATION_TYPES = [
    '가족',
    '친구',
    '연인',
    '적대',
    '동료',
    '스승',
    '제자',
    '라이벌',
    '기타',
];

export default function RelationshipForm({
    workId,
    characters,
    relationship,
    onClose,
}: RelationshipFormProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [fromCharacter, setFromCharacter] = useState(relationship?.from_character || '');
    const [toCharacter, setToCharacter] = useState(relationship?.to_character || '');
    const [relationType, setRelationType] = useState(relationship?.relation_type || '');
    const [notes, setNotes] = useState(relationship?.notes || '');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!fromCharacter || !toCharacter) {
            setError('두 캐릭터를 모두 선택해주세요.');
            return;
        }

        if (fromCharacter === toCharacter) {
            setError('같은 캐릭터끼리는 관계를 설정할 수 없습니다.');
            return;
        }

        setIsSubmitting(true);

        try {
            const formData = new FormData();
            if (relationship?.id) {
                formData.append('id', relationship.id);
            }
            formData.append('work_id', workId);
            formData.append('from_character', fromCharacter);
            formData.append('to_character', toCharacter);
            formData.append('relation_type', relationType);
            formData.append('notes', notes);

            await upsertRelationship(formData);
            router.refresh();
            onClose();
        } catch (err) {
            console.error('Failed to save relationship:', err);
            setError('관계 저장에 실패했습니다.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h3>{relationship ? '관계 수정' : '관계 추가'}</h3>
                    <button onClick={onClose} className={styles.closeButton}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && (
                        <div className={styles.error}>{error}</div>
                    )}

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="from_character">인물 1 *</label>
                            <select
                                id="from_character"
                                value={fromCharacter}
                                onChange={(e) => setFromCharacter(e.target.value)}
                                required
                            >
                                <option value="">선택하세요</option>
                                {characters.map((char) => (
                                    <option key={char.id} value={char.id}>
                                        {char.name} {char.role && `(${char.role})`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.formArrow}>→</div>

                        <div className={styles.formGroup}>
                            <label htmlFor="to_character">인물 2 *</label>
                            <select
                                id="to_character"
                                value={toCharacter}
                                onChange={(e) => setToCharacter(e.target.value)}
                                required
                            >
                                <option value="">선택하세요</option>
                                {characters.map((char) => (
                                    <option key={char.id} value={char.id}>
                                        {char.name} {char.role && `(${char.role})`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="relation_type">관계 유형</label>
                        <select
                            id="relation_type"
                            value={relationType}
                            onChange={(e) => setRelationType(e.target.value)}
                        >
                            <option value="">선택하세요</option>
                            {RELATION_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="notes">메모</label>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="관계에 대한 상세 설명을 입력하세요..."
                            rows={3}
                        />
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            onClick={onClose}
                            className={styles.cancelButton}
                        >
                            취소
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={styles.submitButton}
                        >
                            {isSubmitting ? '저장 중...' : '저장'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
