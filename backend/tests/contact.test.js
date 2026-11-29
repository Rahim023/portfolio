const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const nodemailer = require("nodemailer");
const app = require("../src/app");

const originalCreateTransport = nodemailer.createTransport;
const config = {
  SMTP_HOST: "smtp.example.com",
  SMTP_PORT: "465",
  SMTP_SECURE: "true",
  SMTP_FROM: "authorized-sender@example.com",
  SMTP_USER: "sender@example.com",
  SMTP_PASS: "test-password",
};
const originalEnv = Object.fromEntries(Object.keys(config).map((key) => [key, process.env[key]]));
let server;

const validMessage = {
  name: "Visitor Name",
  email: "visitor@example.com",
  subject: "Project inquiry",
  message: "I would like to discuss a project.",
  website: "",
};

function contact(body) {
  return new Promise((resolve, reject) => {
    const request = http.request({
      host: "127.0.0.1",
      port: server.address().port,
      path: "/api/contact",
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }, (response) => {
      let data = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { data += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, body: JSON.parse(data) }));
    });
    request.on("error", reject);
    request.end(JSON.stringify(body));
  });
}

before(async () => {
  Object.assign(process.env, config);
  server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
});

after(async () => {
  nodemailer.createTransport = originalCreateTransport;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("sends contact fields over SMTP with the visitor as reply-to", async () => {
  let transportOptions;
  let mail;
  nodemailer.createTransport = (options) => {
    transportOptions = options;
    return { sendMail: async (message) => { mail = message; } };
  };
  const message = {
    ...validMessage,
    name: '<Visitor & "friend">',
    subject: "Project <inquiry>",
    message: "Hello <script>alert('x')</script>, let's discuss a project.",
  };
  const result = await contact(message);
  assert.equal(result.status, 200);
  assert.equal(result.body.message, "Message sent successfully.");
  assert.equal(transportOptions.host, config.SMTP_HOST);
  assert.equal(transportOptions.port, 465);
  assert.equal(transportOptions.secure, true);
  assert.deepEqual(transportOptions.auth, { user: config.SMTP_USER, pass: config.SMTP_PASS });
  assert.equal(mail.from.address, config.SMTP_FROM);
  assert.equal(mail.to, "rahimkhan231205@gmail.com");
  assert.deepEqual(mail.replyTo, { name: message.name, address: message.email });
  for (const value of [message.name, message.email, message.subject, message.message]) {
    assert.ok(mail.text.includes(value));
  }
  assert.ok(mail.html.includes("&lt;script&gt;"));
  assert.ok(!mail.html.includes("<script>"));
});

test("supports STARTTLS SMTP configuration", async () => {
  let options;
  nodemailer.createTransport = (config) => {
    options = config;
    return { sendMail: async () => {} };
  };
  process.env.SMTP_PORT = "587";
  process.env.SMTP_SECURE = "false";
  try {
    assert.equal((await contact(validMessage)).status, 200);
    assert.equal(options.port, 587);
    assert.equal(options.secure, false);
    assert.equal(options.requireTLS, true);
  } finally {
    process.env.SMTP_PORT = config.SMTP_PORT;
    process.env.SMTP_SECURE = config.SMTP_SECURE;
  }
});

test("rejects invalid fields and the honeypot without sending email", async () => {
  let calls = 0;
  nodemailer.createTransport = () => { calls++; };
  for (const body of [
    { ...validMessage, name: "x" },
    { ...validMessage, email: "invalid" },
    { ...validMessage, email: `${"a".repeat(250)}@example.com` },
    { ...validMessage, subject: "no" },
    { ...validMessage, message: "too short" },
    { ...validMessage, website: "spam" },
  ]) {
    assert.equal((await contact(body)).status, 400);
  }
  assert.equal(calls, 0);
});

test("reports missing or invalid SMTP configuration", async () => {
  let calls = 0;
  nodemailer.createTransport = () => { calls++; };
  for (const key of Object.keys(config)) {
    delete process.env[key];
    const result = await contact(validMessage);
    assert.equal(result.status, 503);
    assert.equal(result.body.message, "Email service is not configured yet.");
    process.env[key] = config[key];
  }
  for (const [key, value] of [["SMTP_PORT", "0"], ["SMTP_PORT", "abc"], ["SMTP_SECURE", "yes"], ["SMTP_FROM", "invalid"]]) {
    process.env[key] = value;
    assert.equal((await contact(validMessage)).status, 503);
    process.env[key] = config[key];
  }
  assert.equal(calls, 0);
});

test("reports SMTP failures without claiming success", async () => {
  nodemailer.createTransport = () => ({
    sendMail: async () => { throw new Error("SMTP unavailable"); },
  });
  const result = await contact(validMessage);
  assert.equal(result.status, 500);
  assert.equal(result.body.message, "Unable to send your message right now.");
});
