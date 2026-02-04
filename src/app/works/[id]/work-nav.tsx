'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './layout.module.css';
import { clsx } from 'clsx';

export default function WorkNav({ id }: { id: string }) {
    const pathname = usePathname();

    const isOverview = pathname === `/works/${id}`;
    const isCharacters = pathname.startsWith(`/works/${id}/characters`);
    const isRules = pathname.startsWith(`/works/${id}/rules`);
    const isRelationships = pathname.startsWith(`/works/${id}/relationships`);

    return (
        <nav className={styles.nav}>
            <Link
                href={`/works/${id}`}
                className={clsx(styles.link, isOverview && styles.activeLink)}
            >
                작품 개요
            </Link>
            <Link
                href={`/works/${id}/characters`}
                className={clsx(styles.link, isCharacters && styles.activeLink)}
            >
                등장인물
            </Link>
            <Link
                href={`/works/${id}/relationships`}
                className={clsx(styles.link, isRelationships && styles.activeLink)}
            >
                인물 관계도
            </Link>
            <Link
                href={`/works/${id}/rules`}
                className={clsx(styles.link, isRules && styles.activeLink)}
            >
                세계관 설정
            </Link>
            <Link
                href={`/works/${id}/arcs`}
                className={clsx(styles.link, pathname.startsWith(`/works/${id}/arcs`) && styles.activeLink)}
            >
                스토리 아크
            </Link>
            <Link
                href={`/works/${id}/chronology`}
                className={clsx(styles.link, pathname.startsWith(`/works/${id}/chronology`) && styles.activeLink)}
            >
                연대기
            </Link>
            <Link
                href={`/works/${id}/story-room`}
                className={clsx(styles.link, pathname.startsWith(`/works/${id}/story-room`) && styles.activeLink)}
            >
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ⚡ 스토리 룸
                </span>
            </Link>
        </nav>
    );
}
