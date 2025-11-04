import request from "supertest";
import mongoose from "mongoose";
import path from "path";
import app from "../../server.js";
import User from "../../backend/models/User.js";
import Dataset from "../../backend/models/Dataset.js";

describe("Dataset Routes", () => {
  let token;
  let userId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || "mongodb://localhost:27017/ml_training_test", {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    await User.deleteMany({});
    await Dataset.deleteMany({});

    const userRes = await request(app)
      .post("/api/auth/signup")
      .send({
        username: "datasetuser",
        email: "datasetuser@example.com",
        password: "password123"
      });
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "datasetuser@example.com",
        password: "password123"
      });
    token = loginRes.body.token;
    userId = loginRes.body.user.id;
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Dataset.deleteMany({});
    await mongoose.connection.close();
  });

  it("should upload a valid CSV dataset", async () => {
    const res = await request(app)
      .post("/api/datasets/upload")
      .set("Authorization", `Bearer ${token}`)
      .attach("file", path.resolve(__dirname, "../test_files/sample.csv"));
    expect(res.statusCode).toBe(201);
    expect(res.body.datasetId).toBeDefined();
    expect(res.body.features).toBeInstanceOf(Array);
    expect(typeof res.body.targetColumn).toBe("string");
  });

  it("should reject upload if file is missing", async () => {
    const res = await request(app)
      .post("/api/datasets/upload")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
  });

  it("should list datasets for user", async () => {
    const res = await request(app)
      .get(`/api/datasets/${userId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
  });

  it("should delete dataset by owner", async () => {
    const uploadRes = await request(app)
      .post("/api/datasets/upload")
      .set("Authorization", `Bearer ${token}`)
      .attach("file", path.resolve(__dirname, "../test_files/sample.csv"));
    const datasetId = uploadRes.body.datasetId;

    const deleteRes = await request(app)
      .delete(`/api/datasets/${datasetId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.message).toBe("Dataset deleted successfully");
  });
});
