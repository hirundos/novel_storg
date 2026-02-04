'use client';

import FocusLayout from '@/components/editor/FocusLayout';
import { embedWorkData } from '@/actions/embedding-actions';
import { useState, use } from 'react';
import { Database, RotateCw } from 'lucide-react';

export default function StoryRoomPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [embedding, setEmbedding] = useState(false);

    // Embed logic is less prominent now, maybe move to a settings modal or keep small in header?
    // The ContextHeader might be a good place, but currently ContextHeader is presentation only.
    // Let's keep the sync button floating or integrated? 
    // User wants "Clean". 
    // Let's put a small floating action or just inject it into FocusLayout props?
    // Actually, FocusLayout's ContextHeader could have the button.
    // simpler: Just render FocusLayout. 
    // Wait, where is the "Sync" button now?
    // I should ideally add it to ContextHeader.
    // For now, I'll update FocusLayout to accept an action or render it there.

    // Let's modify FocusLayout to have "onSync" or similar?
    // Or just pass the logic down.

    return (
        <FocusLayout workId={id} />
    );
}
