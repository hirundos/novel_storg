
import { createClient } from '@/lib/supabase-server';
import { getChronologyEvents } from '@/actions/chronology-actions';
import TimelineView from './timeline-view';
// WorkNav is now imported in the layout.tsx if we follow the standard pattern, 
// but based on `features.md`, WorkNav is used inside page components or a dedicated layout.
// Checking `src/app/works/[id]/work-nav.tsx` suggests it's likely used in `src/app/works/[id]/layout.tsx`.
// Let's verify layout.tsx first before adding WorkNav here manually, but for now I'll assume layout handles it.
// Actually, let's just create the page content.

export default async function ChronologyPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const events = await getChronologyEvents(id);

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '100px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#333' }}>연대기 (Chronology)</h2>
                <p style={{ color: '#666', marginTop: '8px' }}>
                    작품의 주요 사건을 시간 순서대로 기록하여 설정 오류를 방지하세요.
                </p>
            </div>

            <TimelineView workId={id} events={events} />
        </div>
    );
}
