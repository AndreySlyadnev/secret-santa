import { describe, it, expect } from "vitest";
import { toDative, toGenitive } from "./russian";

describe("toDative", () => {
  it("склоняет женские имена на -а/-я", () => {
    expect(toDative("Аня")).toBe("Ане");
    expect(toDative("Галя")).toBe("Гале");
    expect(toDative("Даша")).toBe("Даше");
    expect(toDative("Настя")).toBe("Насте");
  });

  it("склоняет мужские имена на -а/-я", () => {
    expect(toDative("Витя")).toBe("Вите");
    expect(toDative("Боря")).toBe("Боре");
    expect(toDative("Ваня")).toBe("Ване");
  });

  it("склоняет имена на -ия", () => {
    expect(toDative("Мария")).toBe("Марии");
    expect(toDative("Наталия")).toBe("Наталии");
  });

  it("склоняет мужские имена на -й и на согласную", () => {
    expect(toDative("Сергей")).toBe("Сергею");
    expect(toDative("Дмитрий")).toBe("Дмитрию");
    expect(toDative("Иван")).toBe("Ивану");
    expect(toDative("Олег")).toBe("Олегу");
  });

  it("склоняет имя с отчеством — каждое слово", () => {
    expect(toDative("Мария Ивановна")).toBe("Марии Ивановне");
    expect(toDative("Сергей Петрович")).toBe("Сергею Петровичу");
  });

  it("не ломается на пустой строке", () => {
    expect(toDative("")).toBe("");
    expect(toDative("   ")).toBe("");
  });
});

describe("toGenitive", () => {
  it("склоняет имена на -я", () => {
    expect(toGenitive("Аня")).toBe("Ани");
    expect(toGenitive("Витя")).toBe("Вити");
    expect(toGenitive("Боря")).toBe("Бори");
    expect(toGenitive("Катя")).toBe("Кати");
  });

  it("склоняет имена на -а (шипящие/заднеязычные → -и, иначе -ы)", () => {
    expect(toGenitive("Даша")).toBe("Даши");
    expect(toGenitive("Саша")).toBe("Саши");
    expect(toGenitive("Ника")).toBe("Ники");
    expect(toGenitive("Вера")).toBe("Веры");
    expect(toGenitive("Лена")).toBe("Лены");
  });

  it("склоняет имена на -ия", () => {
    expect(toGenitive("Мария")).toBe("Марии");
  });

  it("склоняет мужские имена на -й и согласную", () => {
    expect(toGenitive("Сергей")).toBe("Сергея");
    expect(toGenitive("Дмитрий")).toBe("Дмитрия");
    expect(toGenitive("Иван")).toBe("Ивана");
    expect(toGenitive("Олег")).toBe("Олега");
  });

  it("склоняет имя с отчеством — каждое слово", () => {
    expect(toGenitive("Мария Ивановна")).toBe("Марии Ивановны");
    expect(toGenitive("Сергей Петрович")).toBe("Сергея Петровича");
  });

  it("не ломается на пустой строке", () => {
    expect(toGenitive("")).toBe("");
  });
});
