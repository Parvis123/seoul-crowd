// Some lines on the site have a few wordings. One roll per visit chooses among
// them, so a sentence does not change under the reader when fresh figures arrive.
const ROLL = Math.random()

/** This visit's choice from a pool of wordings. */
export const pick = <T,>(pool: readonly T[]): T => pool[Math.floor(ROLL * pool.length)]
