import { normalizeISPB } from "../../src/utils/normalize-ispb";

describe("normalizeISPB", () => {
  it("should normalize ISPB removing leading zeros", () => {
    expect(normalizeISPB("0012345678")).toBe("12345678");
  });

  it("should normalize numeric ISPB", () => {
    expect(normalizeISPB(12345678)).toBe("12345678");
  });
});
