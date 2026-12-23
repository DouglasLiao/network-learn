/** Bit strings such as "10011", most significant bit first. */
export type Bits = string;

const xor = (one: Bits, other: Bits): Bits =>
  Array.from(one, (bit, i) => (bit === other[i] ? "0" : "1")).join("");

export type DivisionStep = {
  /** Position where the generator was aligned. */
  offset: number;
  /** Whole message after subtracting the generator there. */
  result: Bits;
};

/** Modulo-2 long division: subtraction is XOR, and there are no carries. */
export function divide(message: Bits, generator: Bits): DivisionStep[] {
  const steps: DivisionStep[] = [];
  let current = message;
  for (let offset = 0; offset <= message.length - generator.length; offset++) {
    if (current[offset] === "0") continue;
    const end = offset + generator.length;
    current = current.slice(0, offset) + xor(current.slice(offset, end), generator) + current.slice(end);
    steps.push({ offset, result: current });
  }
  return steps;
}

/** What is left in the last positions, one fewer than the generator has. */
export function remainder(message: Bits, generator: Bits): Bits {
  return (divide(message, generator).at(-1)?.result ?? message).slice(1 - generator.length);
}

/** Appends the check bits that make the whole message divisible by the generator. */
export const encode = (data: Bits, generator: Bits): Bits =>
  data + remainder(data + "0".repeat(generator.length - 1), generator);

/** Flips the bits marked with 1 in the error pattern. */
export const corrupt = (message: Bits, error: Bits): Bits => xor(message, error);

export const isIntact = (message: Bits, generator: Bits) => !remainder(message, generator).includes("1");
