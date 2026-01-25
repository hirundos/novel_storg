import RuleForm from '../rule-form';

export default async function NewRulePage({ params }: { params: Promise<{ id: string }> }) {
    const { id: workId } = await params;
    return <RuleForm workId={workId} />;
}
