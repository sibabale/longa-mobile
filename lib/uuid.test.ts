import { generateUUID } from "./uuid";

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("uuid", () => {
  describe("generateUUID", () => {
    it("returns a string matching UUID v4 format", () => {
      const id = generateUUID();
      expect(id).toMatch(UUID_V4_REGEX);
    });

    it("returns unique values on consecutive calls", () => {
      const a = generateUUID();
      const b = generateUUID();
      expect(a).not.toBe(b);
    });
  });
});
