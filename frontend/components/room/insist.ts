/** A connection that drops cuts everything on its way at once, so what fails is asked for again, up to three times. */
export async function insist<T>(ask: () => Promise<T>): Promise<T> {
  for (let turn = 1; ; turn++) {
    try { return await ask(); } catch (reason) {
      if (turn === 3) throw reason;
      await new Promise(next => setTimeout(next, turn * 400));
    }
  }
}
