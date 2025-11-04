import request from "supertest";
import mongoose from "mongoose";
import app from "../../server.js"; // Assuming app export from server.js
import User from "../../backend/models/User.js";

describe("Auth Routes", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || "mongodb://localhost:27017/ml_training_test", {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  describe("POST /api/auth/signup", () => {
    it("should create a new user", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({
          username: "testuser",
          email: "testuser@example.com",
          password: "password123"
        });
      expect(res.statusCode).toEqual(201);
      expect(res.body.message).toEqual("User registered successfully");
    });

    it("should not allow duplicate username or email", async () => {
      await User.create({
        username: "existinguser",
        email: "existing@example.com",
        passwordHash: "hashed"
      });
      const res = await request(app)
        .post("/api/auth/signup")
        .send({
          username: "existinguser",
          email: "existing@example.com",
          password: "password123"
        });
      expect(res.statusCode).toEqual(409);
    });

    it("should validate input", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({
          username: "ab",
          email: "not-an-email",
          password: "123"
        });
      expect(res.statusCode).toEqual(400);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeAll(async () => {
      await request(app)
        .post("/api/auth/signup")
        .send({
          username: "loginuser",
          email: "loginuser@example.com",
          password: "password123"
        });
    });

    it("should login with correct credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "loginuser@example.com",
          password: "password123"
        });
      expect(res.statusCode).toEqual(200);
      expect(res.body.token).toBeDefined();
    });

    it("should not login with wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "loginuser@example.com",
          password: "wrongpass"
        });
      expect(res.statusCode).toEqual(401);
    });

    it("should validate input", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "not-an-email",
          password: ""
        });
      expect(res.statusCode).toEqual(400);
    });
  });
});
