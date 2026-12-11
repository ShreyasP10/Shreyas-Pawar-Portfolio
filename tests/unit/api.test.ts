import { describe, expect, it } from "vitest";
import { POST as postContact } from "@/app/api/contact/route";

function contactRequest(body: unknown): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

const VALID_BODY = {
  name: "Shreyas Pawar",
  email: "shreyaspawar1011@gmail.com",
  message: "Hello, this is a valid test message.",
};

describe("UT-03 · POST /api/contact validation", () => {
  it("rejects invalid JSON with 400", async () => {
    const res = await postContact(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{not json",
      })
    );
    expect(res.status).toBe(400);
    expect((await res.json()).success).toBe(false);
  });

  it("rejects a short name with 400", async () => {
    const res = await postContact(contactRequest({ ...VALID_BODY, name: "S" }));
    expect(res.status).toBe(400);
  });

  it("rejects a malformed email with 400", async () => {
    const res = await postContact(
      contactRequest({ ...VALID_BODY, email: "not-an-email" })
    );
    expect(res.status).toBe(400);
  });

  it("rejects a short message with 400", async () => {
    const res = await postContact(contactRequest({ ...VALID_BODY, message: "short" }));
    expect(res.status).toBe(400);
  });

  it("accepts a valid payload when no Resend key is set", async () => {
    const savedKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const res = await postContact(contactRequest(VALID_BODY));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.mailto).toContain("mailto:shreyaspawar1011@gmail.com");
    } finally {
      if (savedKey !== undefined) process.env.RESEND_API_KEY = savedKey;
    }
  });
});
