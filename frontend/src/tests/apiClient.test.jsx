import { describe, expect, it } from "vitest";
import { normalizeApiBaseUrl } from "../api/client";

describe("normalizeApiBaseUrl", () => {
  it("appends /api when omitted and strips trailing slashes", () => {
    expect(normalizeApiBaseUrl("https://event-ticket-booking-api-d75c.onrender.com")).toBe(
      "https://event-ticket-booking-api-d75c.onrender.com/api"
    );
    expect(normalizeApiBaseUrl("https://event-ticket-booking-api-d75c.onrender.com/")).toBe(
      "https://event-ticket-booking-api-d75c.onrender.com/api"
    );
    expect(normalizeApiBaseUrl("http://localhost:8000/api")).toBe("http://localhost:8000/api");
    expect(normalizeApiBaseUrl("")).toBe("/api");
  });
});
