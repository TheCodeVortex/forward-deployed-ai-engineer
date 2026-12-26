// Pull the text out of raw server-sent events, the way an SDK does under the hood.
const raw = [
  "event: content_block_delta",
  'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hello"}}',
  "",
  "event: content_block_delta",
  'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":", world"}}',
].join("\n");

const text = raw
  .split("\n")
  .filter((line) => line.startsWith("data: "))
  .map((line) => JSON.parse(line.slice(6)).delta.text)
  .join("");

console.log(text); // Hello, world
