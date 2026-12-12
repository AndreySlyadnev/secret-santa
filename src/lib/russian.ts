/**
 * Склонение русских имен.
 */

function declineDative(w: string): string {
  if (!w) return w;
  // Мария → Марии, Наталия → Наталии
  if (/ия$/i.test(w)) return `${w.slice(0, -2)}ии`;
  // Аня → Ане, Витя → Вите, Боря → Боре, Саша → Саше
  if (/[ая]$/i.test(w)) return `${w.slice(0, -1)}е`;
  // Любовь → Любови (женский род на мягкий знак)
  if (/[ь]$/i.test(w)) return `${w.slice(0, -1)}и`;
  // Сергей → Сергею, Алексей → Алексею, Дмитрий → Дмитрию
  if (/[й]$/i.test(w)) return `${w.slice(0, -1)}ю`;
  // Иван → Ивану, Олег → Олегу
  return `${w}у`;
}

function declineGenitive(w: string): string {
  if (!w) return w;
  // Мария → Марии, Наталия → Наталии
  if (/ия$/i.test(w)) return `${w.slice(0, -2)}ии`;
  // Аня → Ани, Витя → Вити, Катя → Кати (-я → -и)
  if (/[я]$/i.test(w)) return `${w.slice(0, -1)}и`;
  // Даша → Даши, Ника → Ники (-а после шипящих/заднеязычных → -и),
  // Вера → Веры, Лена → Лены (-а → -ы)
  if (/[а]$/i.test(w)) {
    const prev = w.slice(-2, -1).toLowerCase();
    if ("жшчщцкгх".includes(prev)) return `${w.slice(0, -1)}и`;
    return `${w.slice(0, -1)}ы`;
  }
  // Любовь → Любови (женский род на -ь)
  if (/[ь]$/i.test(w)) return `${w.slice(0, -1)}и`;
  // Сергей → Сергея, Дмитрий → Дмитрия (-й → -я)
  if (/[й]$/i.test(w)) return `${w.slice(0, -1)}я`;
  // Иван → Ивана, Олег → Олега (согласная → +а)
  return `${w}а`;
}

/**
 * Приводит имя к дательному падежу (кому?).
 * Поддерживает несколько слов («Мария Ивановна») — склоняется каждое слово.
 * Редкие исключения с беглыми гласными (Павел → Павлу) не обрабатываются;
 * фамилии на -ова/-ев/-ин (женские) склоняются по особым правилам и не покрыты.
 */
export function toDative(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(declineDative)
    .join(" ");
}

/**
 * Приводит имя к родительному падежу (кого? чего?). Склоняется каждое слово.
 */
export function toGenitive(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(declineGenitive)
    .join(" ");
}
