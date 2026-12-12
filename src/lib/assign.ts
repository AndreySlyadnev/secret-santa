/**
 * Жеребьёвка: случайная перестановка без неподвижных точек
 * (никто не дарит подарок самому себе).
 *
 * Возвращает массив `perm` длины n, где `perm[i]` — индекс получателя
 * для участника с индексом `i`. Гарантии:
 *   - `perm` — перестановка (каждый получает ровно один подарок);
 *   - `perm[i] !== i` для всех i.
 *
 * Реализация: перемешивание Фишера–Йетса, затем устранение
 * неподвижных точек обменами.
 */
export function derangement(n: number, rng: () => number = Math.random): number[] {
  if (n < 2) {
    throw new Error("Для жеребьёвки нужно минимум 2 участника");
  }

  const a: number[] = Array.from({ length: n }, (_, i) => i);

  // Перемешивание Фишера–Йетса.
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  // Собираем неподвижные точки (a[i] === i).
  const fixed: number[] = [];
  for (let i = 0; i < n; i++) {
    if (a[i] === i) fixed.push(i);
  }

  if (fixed.length === 1) {
    // Одна неподвижная точка — обмениваем с случайным другим индексом.
    const x = fixed[0];
    let j = Math.floor(rng() * (n - 1));
    if (j >= x) j += 1;
    [a[x], a[j]] = [a[j], a[x]];
  } else if (fixed.length > 1) {
    // Несколько неподвижных точек — сдвигаем их значения по циклу
    // (a[fixed[k]] = fixed[(k+1) % len]), не задевая остальные позиции.
    for (let k = 0; k < fixed.length; k++) {
      a[fixed[k]] = fixed[(k + 1) % fixed.length];
    }
  }

  return a;
}

/**
 * По списку id участников строит пары «даритель → получатель».
 */
export function buildAssignments(
  memberIds: string[],
  rng: () => number = Math.random,
): Array<{ giverId: string; receiverId: string }> {
  const perm = derangement(memberIds.length, rng);
  return memberIds.map((giverId, i) => ({
    giverId,
    receiverId: memberIds[perm[i]],
  }));
}
