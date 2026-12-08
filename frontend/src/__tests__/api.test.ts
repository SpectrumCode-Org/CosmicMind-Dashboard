import { getApiUrl } from "@/utils/api";

describe("getApiUrl", () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_URL;

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    }
  });

  it("returns NEXT_PUBLIC_API_URL when explicitly configured", () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.cosmicmind.dev/api";
    expect(getApiUrl()).toBe("https://api.cosmicmind.dev/api");
  });

  it("falls back to localhost:8000/api in local development", () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    expect(getApiUrl()).toBe("http://localhost:8000/api");
  });
});
