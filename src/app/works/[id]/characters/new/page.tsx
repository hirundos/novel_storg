import CharacterForm from '../character-form';

export default async function NewCharacterPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: workId } = await params;
    return <CharacterForm workId={workId} />;
}
