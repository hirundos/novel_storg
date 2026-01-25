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
        <h1 className={styles.title}>내 작품 서재</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/works/new" className={styles.createButton}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={16} />
              새 작품 만들기
            </div>
          </Link>
          <LogoutButton />
        </div>
      </header>

      {works && works.length > 0 ? (
        <div className={styles.grid}>
          {works.map((work) => (
            <Link key={work.id} href={`/works/${work.id}`} className={styles.card}>
              <h2>{work.title}</h2>
              <p>{work.description || "등록된 줄거리가 없습니다."}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>아직 등록된 작품이 없습니다. 새로운 이야기를 시작해보세요!</p>
          {error && <p style={{ color: 'red', marginTop: '10px' }}>데이터베이스 연결 오류가 발생했습니다. .env.local을 확인해주세요.</p>}
        </div>
      )}
    </main>
  );
}
