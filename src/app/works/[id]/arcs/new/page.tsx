import ArcForm from '../arc-form';

export default async function NewArcPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: workId } = await params;
    return <ArcForm workId={workId} />;
}
