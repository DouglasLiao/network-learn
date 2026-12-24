import {
  FILM_SIZES,
  FILMS,
  HEADER_SHARE,
  SIZE_COUNT,
  SIZE_PERIOD,
  SIZE_SEED,
  SIZE_TOLERANCE,
  type FilmId,
  type PaddingBlock,
} from "@/constants/video"
import { createRandom } from "@/engines/random"

/** Size of a part after the padding, up to the next multiple of the block. */
export const padded = (size: number, block: PaddingBlock) => (block === 0 ? size : Math.ceil(size / block) * block)

export const paddedFilm = (film: FilmId, block: PaddingBlock) => FILM_SIZES[film].map((size) => padded(size, block))

/** What crosses the network when a film nobody told the observer about is watched. */
export function secretFilm(round: number, block: PaddingBlock) {
  const random = createRandom(SIZE_SEED + round)
  const film = FILMS[Math.floor(random() * FILMS.length)].id
  return { film, sizes: paddedFilm(film, block).map((size) => size * (1 + random() * HEADER_SHARE)) }
}

/** Position of the first part that a film cannot explain, or -1. The observer knows the rule of the padding. */
export const firstMismatch = (seen: readonly number[], film: FilmId, block: PaddingBlock) =>
  seen.findIndex((size, i) => {
    const expected = padded(FILM_SIZES[film][i], block)
    return size < expected || size > expected * (1 + SIZE_TOLERANCE)
  })

/** Films that explain everything seen so far. */
export const suspectsOf = (seen: readonly number[], block: PaddingBlock) =>
  FILMS.map(({ id }) => id).filter((film) => firstMismatch(seen, film, block) === -1)

/** Bytes that the padding adds to the whole catalog, in percent. */
export function paddingCost(block: PaddingBlock) {
  const sizes = Object.values(FILM_SIZES).flat()
  const total = sizes.reduce((sum, size) => sum + size, 0)
  return (sizes.reduce((sum, size) => sum + padded(size, block), 0) / total - 1) * 100
}

/** Parts that cross the network one after the other. The observer is halfway. */
export class SizeClock {
  now = 0

  restart() {
    this.now = 0
  }

  advance(elapsed: number) {
    this.now = Math.min(this.now + elapsed, SIZE_PERIOD * SIZE_COUNT)
  }

  get seen() {
    return Math.min(SIZE_COUNT, Math.floor(this.now / SIZE_PERIOD + 0.5))
  }

  get finished() {
    return this.now >= SIZE_PERIOD * SIZE_COUNT
  }
}
