'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { Search as SearchIcon } from 'lucide-react';

export default function Search({ placeholder }: { placeholder: string }) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    const handleSearch = useDebouncedCallback((term: string) => {
        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set('query', term);
        } else {
            params.delete('query');
        }
        replace(`${pathname}?${params.toString()}`);
    }, 300);

    return (
        <div style={{ position: 'relative', marginBottom: '32px' }}>
            <div style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#adb5bd',
                pointerEvents: 'none'
            }}>
                <SearchIcon size={20} />
            </div>
            <input
                type="text"
                placeholder={placeholder}
                onChange={(e) => handleSearch(e.target.value)}
                defaultValue={searchParams.get('query')?.toString()}
                className="notebook-input"
                style={{
                    paddingLeft: '44px',
                    paddingRight: '12px',
                    paddingTop: '12px',
                    paddingBottom: '12px',
                    fontSize: '1rem',
                    background: 'rgba(255, 255, 255, 0.4)',
                    backdropFilter: 'blur(4px)',
                    borderRadius: '8px',
                    borderBottom: '2px solid var(--border-color)',
                }}
            />
        </div>
    );
}
