import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import styles from "./page.module.css";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

export const revalidate = 0;

export default async function Home() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: works, error } = await supabase
    .from("works")
    .select("*")
    .eq('user_id', user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching works:", error);
  }

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Your Works</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/works/new" className={styles.createButton}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={16} />
              New Work
            </div>
          </Link>
          <LogoutButton />
        </div>
      </header>

      {works && works.length > 0 ? (
        <div className={styles.grid}>
          {(works as any[]).map((work: any) => (
            <Link key={work.id} href={`/works/${work.id}`} className={styles.card}>
              <h2>{work.title}</h2>
              <p>{work.description || "No description matched."}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>No works found. Create one to get started!</p>
          {error && <p style={{ color: 'red', marginTop: '10px' }}>Error connecting to database. Please check .env.local</p>}
        </div>
      )}
    </main>
  );
}
