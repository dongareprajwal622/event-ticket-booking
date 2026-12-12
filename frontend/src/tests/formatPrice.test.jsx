import { describe, expect, it } from "vitest";
import { formatPrice } from "../utils/formatPrice";

describe("formatPrice", () => {
  it("formats whole numbers using Indian numbering with rupee symbol", () => {
    expect(formatPrice(1500)).toBe("₹1,500");
    expect(formatPrice(125000)).toBe("₹1,25,000");
    expect(formatPrice(0)).toBe("₹0");
  });

  it("formats decimal strings and handles invalid input cleanly", () => {
    expect(formatPrice("499.00")).toBe("₹499");
    expect(formatPrice("2499.50")).toBe("₹2,500");
    expect(formatPrice("not-a-number")).toBe("₹0");
  });
});
