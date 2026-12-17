import { describe, it } from "vitest";

describe("Rate limiting", () => {
  it.todo("allows requests within the configured limit");

  it.todo("rejects requests exceeding the limit");

  it.todo("resets limits after the time window expires");

  it.todo("isolates limits between different clients");

  it.todo("isolates limits between different endpoints");

  it.todo("handles concurrent requests atomically");
});