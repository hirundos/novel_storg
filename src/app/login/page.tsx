import styles from './login.module.css';
import { login } from './actions';

export default function LoginPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Novel Storg Login</h1>
                <form action={login} className={styles.form}>
                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        required
                        className={styles.input}
                    />
                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        required
                        className={styles.input}
                    />
                    <button type="submit" className={styles.button}>
                        Login
                    </button>
                </form>
                <p style={{ marginTop: '16px', fontSize: '0.9rem', color: '#666' }}>
                    Don't have an account?{' '}
                    <a href="/signup" style={{ color: '#000', fontWeight: 600 }}>
                        Sign Up
                    </a>
                </p>
            </div>
        </div>
    );
}
