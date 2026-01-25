import { createWork } from '../actions'
import styles from './page.module.css'

export default function NewWorkPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Create New Work</h1>
                <form action={createWork} className={styles.form}>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="title">Title *</label>
                        <input id="title" name="title" className={styles.input} required placeholder="My Epic Novel" />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="genre">Genre</label>
                        <input id="genre" name="genre" className={styles.input} placeholder="Fantasy, Sci-Fi..." />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="description">Description</label>
                        <textarea id="description" name="description" className={styles.textarea} placeholder="A short summary..." />
                    </div>

                    <button type="submit" className={styles.button}>Create Work</button>
                </form>
            </div>
        </div>
    )
}
