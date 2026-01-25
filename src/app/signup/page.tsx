import styles from '../login/login.module.css';
import { signup } from './actions';

export default function SignupPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Create Account</h1>
                <form action={signup} className={styles.form}>
                    <input
                        name="displayName"
                        type="text"
                        placeholder="Display Name (optional)"
                        className={styles.input}
                    />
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
                        placeholder="Password (min 6 characters)"
                        required
                        minLength={6}
                        className={styles.input}
                    />
                    <button type="submit" className={styles.button}>
                        Sign Up
                    </button>
                </form>
                <p style={{ marginTop: '16px', fontSize: '0.9rem', color: '#666' }}>
                    Already have an account?{' '}
                    <a href="/login" style={{ color: '#000', fontWeight: 600 }}>
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
}
