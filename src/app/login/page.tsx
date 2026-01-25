import styles from './login.module.css';
import { login } from './actions';

export default function LoginPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Novel Storg 로그인</h1>
                <form action={login} className={styles.form}>
                    <input
                        name="email"
                        type="email"
                        placeholder="이메일"
                        required
                        className={styles.input}
                    />
                    <input
                        name="password"
                        type="password"
                        placeholder="비밀번호"
                        required
                        className={styles.input}
                    />
                    <button type="submit" className={styles.button}>
                        로그인
                    </button>
                </form>
                <p style={{ marginTop: '16px', fontSize: '0.9rem', color: '#666' }}>
                    계정이 없으신가요?{' '}
                    <a href="/signup" style={{ color: '#000', fontWeight: 600 }}>
                        회원가입
                    </a>
                </p>
            </div>
        </div>
    );
}
