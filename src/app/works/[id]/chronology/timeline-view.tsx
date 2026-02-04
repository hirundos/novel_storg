'use client';

import { useState } from 'react';
import { ChronologyEvent, reorderChronologyEvents } from '@/actions/chronology-actions';
import EventForm from './event-form';
import { Plus, ArrowUp, ArrowDown } from 'lucide-react';

interface TimelineViewProps {
    workId: string;
    events: ChronologyEvent[];
}

export default function TimelineView({ workId, events }: TimelineViewProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<ChronologyEvent | undefined>(undefined);
    const [localEvents, setLocalEvents] = useState(events);
    const [reorderLoading, setReorderLoading] = useState(false);

    // Sync local events if props change (e.g. after refresh)
    // But careful not to overwrite optimistic updates if we were dragging...
    // simpler: just sync always for now.
    if (events !== localEvents && !reorderLoading) {
        setLocalEvents(events);
    }
    // Warning: The above pattern will cause infinite loop in render if localEvents update triggers re-render.
    // Better to use useEffect or just derive from props if we aren't doing optimistic UIcomplexly.
    // For simple "click up/down", props + optimistic is fine.

    // Actually, simpler: just use props for rendering, and action triggers refresh.
    // Optimistic UI for button clicks is nice.

    const handleMove = async (index: number, direction: 'up' | 'down') => {
        if (reorderLoading) return;

        const newEvents = [...events];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;

        if (targetIndex < 0 || targetIndex >= newEvents.length) return;

        // Swap
        const temp = newEvents[index];
        newEvents[index] = newEvents[targetIndex];
        newEvents[targetIndex] = temp;

        // Update order_index
        // We can just re-assign order_index based on array position
        newEvents.forEach((evt, idx) => {
            evt.order_index = idx * 1024; // Spacing
        });

        // Optimistic update (optional, but good for UX)
        // setLocalEvents(newEvents); // If we managed state locally

        setReorderLoading(true);
        try {
            await reorderChronologyEvents(workId, newEvents.map(e => ({ id: e.id, order_index: e.order_index })));
        } catch (error) {
            console.error(error);
            alert('순서 변경 실패');
        } finally {
            setReorderLoading(false);
        }
    };

    const handleCreateClick = () => {
        setSelectedEvent(undefined);
        setIsFormOpen(true);
    };

    const handleEventClick = (event: ChronologyEvent) => {
        setSelectedEvent(event);
        setIsFormOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setSelectedEvent(undefined);
    };

    return (
        <div style={{ position: 'relative', minHeight: '80vh' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
                <button
                    onClick={handleCreateClick}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        background: 'var(--foreground)',
                        color: 'var(--background)',
                        borderRadius: '4px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: '0.9rem'
                    }}
                >
                    <Plus size={16} />
                    이벤트 추가
                </button>
            </div>

            <div style={{ position: 'relative', paddingLeft: '40px' }}>
                {/* Timeline Line */}
                <div style={{
                    position: 'absolute',
                    left: '19px',
                    top: '0',
                    bottom: '0',
                    width: '2px',
                    backgroundColor: '#e0e0e0'
                }} />

                {events.length === 0 ? (
                    <div style={{
                        padding: '40px',
                        textAlign: 'center',
                        color: '#888',
                        background: '#f9f9f9',
                        borderRadius: '8px',
                        border: '1px dashed #ddd'
                    }}>
                        등록된 사건이 없습니다. 첫 번째 사건을 추가해보세요.
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        {events.map((event, index) => (
                            <div key={event.id} style={{ position: 'relative' }}>
                                {/* Timeline Dot */}
                                <div style={{
                                    position: 'absolute',
                                    left: '-26px',
                                    top: '24px',
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    backgroundColor: 'var(--foreground)',
                                    border: '2px solid var(--background)',
                                    boxShadow: '0 0 0 2px #e0e0e0',
                                    zIndex: 1
                                }} />

                                <div className="paper-card" style={{ position: 'relative', paddingRight: '40px' }}>
                                    <div
                                        onClick={() => handleEventClick(event)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            marginBottom: '8px'
                                        }}>
                                            <div style={{
                                                fontSize: '0.9rem',
                                                fontWeight: 600,
                                                color: '#666',
                                                background: '#f0f0f0',
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                display: 'inline-block'
                                            }}>
                                                {event.display_date}
                                            </div>
                                        </div>
                                        <h4 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: '#111' }}>
                                            {event.title}
                                        </h4>
                                        {event.description && (
                                            <p style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                                {event.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Reorder Buttons */}
                                    <div style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '12px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '4px'
                                    }}>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleMove(index, 'up'); }}
                                            disabled={index === 0 || reorderLoading}
                                            style={{
                                                padding: '4px',
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: index === 0 ? 'default' : 'pointer',
                                                color: index === 0 ? '#ddd' : '#888',
                                            }}
                                            title="위로 이동"
                                        >
                                            <ArrowUp size={16} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleMove(index, 'down'); }}
                                            disabled={index === events.length - 1 || reorderLoading}
                                            style={{
                                                padding: '4px',
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: index === events.length - 1 ? 'default' : 'pointer',
                                                color: index === events.length - 1 ? '#ddd' : '#888',
                                            }}
                                            title="아래로 이동"
                                        >
                                            <ArrowDown size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {isFormOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }}>
                    <div style={{ width: '100%', maxWidth: '600px', margin: '20px' }}>
                        <EventForm
                            workId={workId}
                            initialData={selectedEvent}
                            onClose={handleFormClose}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
