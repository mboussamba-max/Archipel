import { describe, expect, it } from "vitest";
import { frequence, humeurDe } from "./sons";

describe("identité sonore", () => {
  it("accorde les notes sur le la 440 Hz", () => {
    expect(frequence("A4")).toBeCloseTo(440);
    expect(frequence("A5")).toBeCloseTo(880);
    expect(frequence("C4")).toBeCloseTo(261.63, 1);
    expect(frequence("Bb3")).toBeCloseTo(233.08, 1);
  });

  it("choisit l'humeur selon l'Indice et la part de risques", () => {
    expect(humeurDe(80, 1, 12)).toBe("serein");
    expect(humeurDe(57, 7, 12)).toBe("tendu");
    expect(humeurDe(63, 5, 12)).toBe("neutre");
    expect(humeurDe(45, 2, 12)).toBe("tendu");
  });
});
