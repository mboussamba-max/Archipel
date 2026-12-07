import { describe, expect, it } from "vitest";
import { controler, hotesAutorises, nomHote } from "./securite";

const req = (en: Record<string, string>, methode = "PUT") => new Request("http://localhost:3000/api/espace", { method: methode, headers: en });
const json = { "content-type": "application/json" };

describe("sécurité de l'API", () => {
  it("extrait le nom d'hôte sans le port", () => {
    expect(nomHote("localhost:3000")).toBe("localhost");
    expect(nomHote("[::1]:3000")).toBe("[::1]");
    expect(nomHote("Archipel.Local")).toBe("archipel.local");
  });

  it("accepte le poste lui-même et refuse un autre hôte (DNS rebinding)", () => {
    expect(controler(req({ host: "localhost:3000" }, "GET"), false)).toBeNull();
    expect(controler(req({ host: "127.0.0.1:3000" }, "GET"), false)).toBeNull();
    expect(controler(req({ host: "attaquant.example:3000" }, "GET"), false)?.statut).toBe(403);
  });

  it("autorise des hôtes supplémentaires par configuration", () => {
    expect(hotesAutorises("archipel.mika.ga, 10.0.0.5")).toContain("archipel.mika.ga");
    expect(controler(req({ host: "archipel.mika.ga" }, "GET"), false, hotesAutorises("archipel.mika.ga"))).toBeNull();
  });

  it("refuse une écriture venant d'un autre site (CSRF)", () => {
    expect(controler(req({ host: "localhost:3000", origin: "https://site-malveillant.example", ...json }), true)?.statut).toBe(403);
    expect(controler(req({ host: "localhost:3000", "sec-fetch-site": "cross-site", ...json }), true)?.statut).toBe(403);
  });

  it("accepte une écriture de la même origine en JSON, refuse un autre format", () => {
    expect(controler(req({ host: "localhost:3000", origin: "http://localhost:3000", ...json }), true)).toBeNull();
    expect(controler(req({ host: "localhost:3000", origin: "http://localhost:3000", "content-type": "text/plain" }), true)?.statut).toBe(415);
  });
});
