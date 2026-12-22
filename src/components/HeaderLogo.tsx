import Image from 'next/image';
import Link from 'next/link';
import styles from './HeaderLogo.module.css';

/** Header logo with the platform line, spelled as in the brand guidelines: always "Powered by RĀGHAVA". */
export default function HeaderLogo() {
  return (
    <Link href="/" className={styles.lockup}>
      <Image src="/logo.png" alt="FLYBIT Dynamics" width={666} height={276} sizes="200px" priority className={styles.logo} />
      <span className={styles.trail} aria-hidden="true">
        <span className={styles.line} />
        <span className={styles.light}>
          <svg viewBox="0 0 126 126" fill="#f5a309">
            <path d="M63 0Q72 54 126 63Q72 72 63 126Q54 72 0 63Q54 54 63 0Z" />
          </svg>
        </span>
      </span>
      <span className={styles.powered}>
        <span className={styles.by}>Powered by</span> <span className={styles.name}>RĀGHAVA</span>
      </span>
    </Link>
  );
}
