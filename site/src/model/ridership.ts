const sum = (list: readonly number[]) => list.reduce((total, value) => total + value, 0)

/**
 * How many people board and leave at a station, or through one line's gates
 * at a station, on an average day. The site uses it to tell a busy station
 * from a quiet one.
 */
export class Ridership {
  /** Boardings on an average day, for each clock hour 0 to 23. */
  readonly on: readonly number[]
  /** Exits, the same way. */
  readonly off: readonly number[]

  constructor(on: readonly number[], off: readonly number[]) {
    this.on = on
    this.off = off
  }

  /** Several sets of figures added together, such as each line's gates at one station. */
  static combine(parts: readonly Ridership[]): Ridership {
    const hours = Array.from({ length: 24 }, (_, h) => h)
    return new Ridership(
      hours.map((h) => sum(parts.map((part) => part.on[h]))),
      hours.map((h) => sum(parts.map((part) => part.off[h]))),
    )
  }

  /** Boardings and exits together, for one hour of the day or, with no hour, the whole day. */
  total(hour: number | null = null): number {
    return hour === null ? sum(this.on) + sum(this.off) : this.on[hour] + this.off[hour]
  }
}
