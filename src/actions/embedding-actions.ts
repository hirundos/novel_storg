'use server';

import { createClient } from '@/lib/supabase-server';
import { generateEmbedding } from '@/lib/gemini';

export async function embedWorkData(workId: string) {
    const supabase = await createClient();

    // 1. Fetch Characters
    const { data: characters } = await supabase
        .from('characters')
        .select('*')
        .eq('work_id', workId);

    if (characters) {
        for (const char of characters) {
            const text = `Character: ${char.name}\nRole: ${char.role || 'N/A'}\nDescription: ${char.notes || ''}\nTraits: ${JSON.stringify(char.traits)}`;
            const embedding = await generateEmbedding(text);

            await supabase.from('rag_documents').insert({
                work_id: workId,
                source_type: 'character',
                source_id: char.id,
                content: text,
                embedding
            });
        }
    }

    // 2. Fetch World Rules
    const { data: rules } = await supabase
        .from('world_rules')
        .select('*')
        .eq('work_id', workId);

    if (rules) {
        for (const rule of rules) {
            const text = `Rule Category: ${rule.category || 'General'}\nContent: ${rule.content}`;
            const embedding = await generateEmbedding(text);

            await supabase.from('rag_documents').insert({
                work_id: workId,
                source_type: 'rule',
                source_id: rule.id,
                content: text,
                embedding
            });
        }
    }

    // 3. Fetch Chapter Events/Summaries (Optional)
    // For now, let's stick to Characters and Rules as primary context.

    return { success: true };
}
