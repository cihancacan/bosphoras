import Image from 'next/image';
import styles from './AnimatedTravelLogo.module.css';
/** Decorative original mark, independent of the header and visible near the search button. */
export function SearchMaskIndicator(){
 return <span aria-hidden="true" className={styles.searchIndicator}><Image src="/images/brand/logo-bosphoras-mask-layer.png" alt="" width={327} height={147} unoptimized className={styles.indicatorImage}/></span>;
}
