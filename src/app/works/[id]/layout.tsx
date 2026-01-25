import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import styles from './layout.module.css';
import { notFound } from 'next/navigation';

export default async function WorkLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    // Fetch work
    const { data: work, error } = await supabase
        .from('works')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !work) {
        notFound();
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.titleWrapper}>
                    <h1 className={styles.title}>{work.title}</h1>
                    <Link href="/">Back to Home</Link>
                </div>
                <nav className={styles.nav}>
                    <Link href={`/works/${id}`} className={styles.link}>Overview</Link>
                    <Link href={`/works/${id}/characters`} className={styles.link}>Characters</Link>
                    <Link href={`/works/${id}/rules`} className={styles.link}>World Rules</Link>
                </nav>
            </header>
            <main>
                {children}
            </main>
        </div>
    );
}
