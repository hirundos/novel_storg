import { createWork } from '../actions'
import styles from './page.module.css'

export default function NewWorkPage() {
    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>새 작품 만들기</h1>
                <form action={createWork} className={styles.form}>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="title">제목 *</label>
                        <input id="title" name="title" className={styles.input} required placeholder="나의 멋진 소설" />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="genre">장르</label>
                        <input id="genre" name="genre" className={styles.input} placeholder="판타지, 로맨스, 무협..." />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="description">줄거리</label>
                        <textarea id="description" name="description" className={styles.textarea} placeholder="짧은 줄거리를 입력하세요..." />
                    </div>

                    <button type="submit" className={styles.button}>작품 생성</button>
                </form>
            </div>
        </div>
    )
}
