import { createClient } from '@/lib/supabase-server';
import RuleForm from '../rule-form';
import { notFound } from 'next/navigation';

export default async function EditRulePage({
    params
}: {
    params: Promise<{ id: string; ruleId: string }>
}) {
    const { id: workId, ruleId } = await params;

    const supabase = await createClient();
    const { data: rule } = await supabase
        .from('world_rules')
        .select('*')
        .eq('id', ruleId)
        .single();

    if (!rule) {
        notFound();
    }

    return <RuleForm workId={workId} rule={rule} />;
}
