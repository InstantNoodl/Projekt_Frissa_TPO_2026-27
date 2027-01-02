// Turns what the player typed into a room code.
// Accepts a bare code ("a1b2c3") or a pasted invite link
// ("https://our.site/a1b2c3"). Returns null if it can't be a code.
// The server has the last word: it answers "Room ... does not exist".
export function parseRoomCode(input: string): string | null {
  const last =
    input
      .trim()
      .split(/[?#]/)[0] // drop ?query and #hash
      .split("/")
      .filter(Boolean)
      .pop() ?? "";

  // codes are lowercase hex today, so "A1B2C3" is accepted as "a1b2c3"
  return /^[A-Za-z0-9_-]{3,32}$/.test(last) ? last.toLowerCase() : null;
}
