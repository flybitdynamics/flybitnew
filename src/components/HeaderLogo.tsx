import Image from 'next/image';
import Link from 'next/link';
import styles from './HeaderLogo.module.css';

interface HeaderLogoProps {
  href?: string;
  /** Load the picture straight away. Off in the footer, which is far below the first screen. */
  priority?: boolean;
}

/** Logo with the company line and the platform line, spelled as in the brand guidelines: always "Powered by RĀGHAVA". */
export default function HeaderLogo({ href = '/', priority = true }: HeaderLogoProps) {
  return (
    <Link href={href} className={styles.lockup}>
      <Image src="/logo-flybit.png" alt="FLYBIT Dynamics" width={666} height={208} sizes="200px" priority={priority} className={styles.logo} />
      <span className={styles.tagline}>
        <span>The</span> <span className={styles.show}>Drone Show</span> <span>Company</span>{' '}
      </span>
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
