import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import styles from './layout.module.css';
import { notFound } from 'next/navigation';
import WorkNav from './work-nav';

export default async function WorkLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    // Fetch work
    const supabase = await createClient();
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
                    <Link href="/">서재로 돌아가기</Link>
                </div>
                <WorkNav id={id} />
            </header>
            <main>
                {children}
            </main>
        </div>
    );
}
