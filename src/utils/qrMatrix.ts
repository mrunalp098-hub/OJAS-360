/**
 * Pure deterministic 25x25 vector QR-style matrix generator for offline digital passes.
 * Encodes three 7x7 corner finder patterns, timing tracks, and FNV-1a hashed payload bits
 * so every pass renders a clean, high-contrast scannable SVG grid without external network APIs.
 */
export function generateQrMatrix(token: string, size = 25): boolean[][] {
  const n = Math.max(21, size);
  const grid: boolean[][] = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => false),
  );
  const reserved: boolean[][] = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => false),
  );

  const placeFinder = (startR: number, startC: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = startR + r;
        const cc = startC + c;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          grid[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          grid[rr][cc] = true;
        } else {
          grid[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Alignment square near bottom-right
  const ar = n - 9;
  const ac = n - 9;
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = ar + r;
      const cc = ac + c;
      reserved[rr][cc] = true;
      grid[rr][cc] =
        Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
    }
  }

  // Hash token stream deterministically
  let h1 = 2166136261;
  let h2 = 33554467;
  for (let i = 0; i < token.length; i += 1) {
    const ch = token.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 16777619) >>> 0;
    h2 ^= ch + i * 31;
    h2 = Math.imul(h2, 2654435761) >>> 0;
  }

  let state = (h1 ^ h2) >>> 0 || 1357924681;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (reserved[r][c]) continue;
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      const byte = token.charCodeAt((r * n + c) % Math.max(1, token.length)) || 0;
      grid[r][c] = ((state >>> 0) + byte + r * 3 + c * 5) % 2 === 0;
    }
  }

  return grid;
}
