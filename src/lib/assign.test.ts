import { describe, it, expect } from "vitest";
import { derangement, buildAssignments } from "./assign";

function isValidDerangement(perm: number[]): boolean {
  const n = perm.length;
  const seen = new Set(perm);
  if (seen.size !== n) return false;
  for (let i = 0; i < n; i++) {
    if (perm[i] < 0 || perm[i] >= n) return false;
    if (perm[i] === i) return false;
  }
  return true;
}

describe("derangement", () => {
  it("возвращает корректную перестановку без самодарений для разных n", () => {
    for (let n = 2; n <= 20; n++) {
      for (let t = 0; t < 200; t++) {
        expect(isValidDerangement(derangement(n))).toBe(true);
      }
    }
  });

  it("никто никогда не дарит сам себе", () => {
    const n = 7;
    for (let t = 0; t < 5000; t++) {
      const p = derangement(n);
      for (let i = 0; i < n; i++) {
        expect(p[i]).not.toBe(i);
      }
    }
  });

  it("распределение не вырождено: каждый раздает нескольким разным людям", () => {
    const n = 5;
    const counts: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    for (let t = 0; t < 5000; t++) {
      const p = derangement(n);
      for (let i = 0; i < n; i++) counts[i][p[i]]++;
    }
    for (let i = 0; i < n; i++) {
      expect(counts[i][i]).toBe(0);
      const positive = counts[i].filter((c) => c > 0).length;
      expect(positive).toBeGreaterThan(1);
    }
  });

  it("детерминирован при фиксированном генераторе", () => {
    const rng = () => 0.5;
    expect(derangement(5, rng)).toEqual(derangement(5, rng));
  });

  it("выбрасывает ошибку при n < 2", () => {
    expect(() => derangement(0)).toThrow();
    expect(() => derangement(1)).toThrow();
  });
});

describe("buildAssignments", () => {
  it("связывает id участников без самодарений", () => {
    const ids = ["a", "b", "c", "d", "e"];
    const pairs = buildAssignments(ids);
    expect(pairs).toHaveLength(5);
    const givers = new Set(pairs.map((p) => p.giverId));
    const receivers = new Set(pairs.map((p) => p.receiverId));
    expect(givers.size).toBe(5);
    expect(receivers.size).toBe(5);
    for (const p of pairs) {
      expect(p.giverId).not.toBe(p.receiverId);
    }
  });
});
