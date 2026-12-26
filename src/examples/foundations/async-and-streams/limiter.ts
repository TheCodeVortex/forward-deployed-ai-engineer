// Run `work` on every item, with at most `limit` running at once.
// Results come back in the same order as the input.
async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index] as T);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let inFlight = 0;
let peak = 0;

async function processTicket(id: number): Promise<string> {
  inFlight++;
  peak = Math.max(peak, inFlight);
  await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 100));
  inFlight--;
  return `ticket ${id} done`;
}

async function main(): Promise<void> {
  const ids = Array.from({ length: 20 }, (_, i) => i + 1);
  const started = performance.now();
  const results = await mapLimit(ids, 3, processTicket);
  const ms = Math.round(performance.now() - started);
  console.log(`${results.length} tickets in ${ms}ms, never more than ${peak} at once`);
  console.log(results.slice(0, 3));
}

void main();
