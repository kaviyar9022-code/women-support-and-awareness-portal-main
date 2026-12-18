import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test, { after, before } from "node:test";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import Admin from "../models/Admin.js";
import Resource from "../models/Resource.js";
import { createApp } from "../app.js";

dotenv.config();
process.env.CLIENT_URLS ||= "http://localhost:5173,http://127.0.0.1:5173";

const app = createApp();
const adminAgent = request.agent(app);
const testUri = process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/hersupport_test";
const testDatabase = decodeURIComponent(new URL(testUri).pathname.replace(/^\/+/, ""));
const testAdminEmail = `api-test-${randomUUID()}@example.test`;
const createdResourceIds = [];
const secret = process.env.JWT_SECRET;
let admin;

before(async () => {
  if (!testDatabase.toLowerCase().endsWith("_test")) {
    throw new Error("MONGO_TEST_URI must use a database name ending in _test");
  }
  if (!secret || secret.length < 32 || secret.includes("replace_this")) {
    throw new Error("Set a strong JWT_SECRET before running API tests");
  }

  await mongoose.connect(testUri);
  admin = await Admin.create({
    name: "API Test Admin",
    email: testAdminEmail,
    password: await bcrypt.hash("test-only-password", 12)
  });
});

after(async () => {
  if (createdResourceIds.length) {
    await Resource.deleteMany({ _id: { $in: createdResourceIds } });
  }
  if (admin) await Admin.deleteOne({ _id: admin._id });
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

test("API authentication, resource routes, validation, and CORS", async () => {
  const csrfResponse = await adminAgent.get("/api/auth/csrf").expect(200);
  const csrfToken = csrfResponse.body.csrfToken;
  assert.ok(csrfToken);

  await adminAgent
    .post("/api/auth/login")
    .send({ email: testAdminEmail, password: "test-only-password" })
    .expect(403);

  await adminAgent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({ email: testAdminEmail, password: "wrong-password" })
    .expect(401);

  const loginResponse = await adminAgent
    .post("/api/auth/login")
    .set("X-CSRF-Token", csrfToken)
    .send({ email: testAdminEmail, password: "test-only-password" })
    .expect(200);
  assert.equal(loginResponse.body.admin.email, testAdminEmail);
  assert.equal(loginResponse.body.token, undefined);
  assert.ok(loginResponse.headers["set-cookie"].some(
    cookie => cookie.startsWith("adminToken=") && /httponly/i.test(cookie)
  ));
  assert.equal((await adminAgent.get("/api/auth/me").expect(200)).body.admin.email, testAdminEmail);
  for (let attempt = 0; attempt < 9; attempt++) {
    await adminAgent
      .post("/api/auth/login")
      .set("X-CSRF-Token", csrfToken)
      .send({ email: testAdminEmail, password: "test-only-password" })
      .expect(200);
  }

  const roleToken = jwt.sign(
    { id: admin._id, role: "user", name: admin.name, email: admin.email },
    secret,
    { algorithm: "HS256", issuer: "hersupport-api", audience: "hersupport-client", expiresIn: "1h" }
  );
  await request(app)
    .get("/api/auth/me")
    .set("Cookie", `adminToken=${roleToken}`)
    .expect(403);

  const expiredToken = jwt.sign(
    { id: admin._id, role: "admin", name: admin.name, email: admin.email },
    secret,
    { algorithm: "HS256", issuer: "hersupport-api", audience: "hersupport-client", expiresIn: "-1s" }
  );
  await request(app)
    .get("/api/auth/me")
    .set("Cookie", `adminToken=${expiredToken}`)
    .expect(401);

  await request(app)
    .post("/api/auth/register")
    .send({ email: testAdminEmail, password: "test-only-password" })
    .expect(404);

  const unauthenticatedResource = {
    title: "Unauthenticated test",
    category: "Rights",
    description: "A request without an admin cookie must not create this resource."
  };
  await request(app).post("/api/resources").send(unauthenticatedResource).expect(401);
  await request(app).put("/api/resources/507f1f77bcf86cd799439011").send(unauthenticatedResource).expect(401);
  await request(app).delete("/api/resources/507f1f77bcf86cd799439011").expect(401);

  const title = `API test ${randomUUID()}`;
  const newResource = {
    title,
    category: "Rights",
    description: "Temporary resource used to verify protected API create and detail routes.",
    websiteLink: "https://www.indiacode.nic.in/"
  };
  await adminAgent
    .post("/api/resources")
    .send(newResource)
    .expect(403);

  const created = await adminAgent
    .post("/api/resources")
    .set("X-CSRF-Token", csrfToken)
    .send(newResource)
    .expect(201);
  const resourceId = created.body.data._id;
  createdResourceIds.push(resourceId);

  assert.equal((await request(app).get(`/api/resources/${resourceId}`).expect(200)).body.data.title, title);
  const searchResult = await request(app).get(`/api/resources?search=${encodeURIComponent(title)}`).expect(200);
  assert.ok(searchResult.body.data.some(resource => resource._id === resourceId));
  const categoryResult = await request(app).get("/api/resources?category=Rights").expect(200);
  assert.ok(categoryResult.body.data.every(resource => resource.category === "Rights"));
  await request(app).get("/api/resources?category=invalid").expect(400);
  await request(app).get("/api/resources?search%5B%24ne%5D=value").expect(400);
  await request(app).get("/api/resources/not-a-valid-id").expect(400);

  const updated = await adminAgent
    .put(`/api/resources/${resourceId}`)
    .set("X-CSRF-Token", csrfToken)
    .send({
      ...newResource,
      title: `${title} updated`,
      category: "Scheme",
      description: "Updated temporary resource used to verify the protected API update route."
    })
    .expect(200);
  assert.equal(updated.body.data.category, "Scheme");

  await adminAgent
    .post("/api/resources")
    .set("X-CSRF-Token", csrfToken)
    .send({ title: "Invalid", category: "Unknown", description: "short", websiteLink: "javascript:alert(1)" })
    .expect(400);

  const allowedOrigin = await request(app)
    .get("/api/health")
    .set("Origin", "http://127.0.0.1:5173")
    .expect(200);
  assert.equal(allowedOrigin.headers["access-control-allow-origin"], "http://127.0.0.1:5173");
  assert.equal(allowedOrigin.headers["access-control-allow-credentials"], "true");
  const rejectedOrigin = await request(app)
    .get("/api/health")
    .set("Origin", "https://untrusted.example")
    .expect(200);
  assert.equal(rejectedOrigin.headers["access-control-allow-origin"], undefined);

  await adminAgent
    .delete(`/api/resources/${resourceId}`)
    .set("X-CSRF-Token", csrfToken)
    .expect(200);
  createdResourceIds.pop();
  await request(app).get(`/api/resources/${resourceId}`).expect(404);

  await adminAgent
    .post("/api/auth/logout")
    .set("X-CSRF-Token", csrfToken)
    .expect(200);
  await adminAgent.get("/api/auth/me").expect(401);

  const renewedCsrf = await adminAgent.get("/api/auth/csrf").expect(200);
  for (let attempt = 0; attempt < 8; attempt++) {
    await adminAgent
      .post("/api/auth/login")
      .set("X-CSRF-Token", renewedCsrf.body.csrfToken)
      .send({ email: `unknown-${attempt}@example.test`, password: "wrong-password" })
      .expect(401);
  }
  await adminAgent
    .post("/api/auth/login")
    .set("X-CSRF-Token", renewedCsrf.body.csrfToken)
    .send({ email: "rate-limit@example.test", password: "wrong-password" })
    .expect(429);
});
