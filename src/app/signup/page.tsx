import styles from '../login/login.module.css';
import { signup } from './actions';

export default function SignupPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>회원가입</h1>
                <form action={signup} className={styles.form}>
                    <input
                        name="displayName"
                        type="text"
                        placeholder="필명 (선택사항)"
                        className={styles.input}
                    />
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
                        placeholder="비밀번호 (6자 이상)"
                        required
                        minLength={6}
                        className={styles.input}
                    />
                    <button type="submit" className={styles.button}>
                        가입하기
                    </button>
                </form>
                <p style={{ marginTop: '16px', fontSize: '0.9rem', color: '#666' }}>
                    이미 계정이 있으신가요?{' '}
                    <a href="/login" style={{ color: '#000', fontWeight: 600 }}>
                        로그인
                    </a>
                </p>
            </div>
        </div>
    );
}
