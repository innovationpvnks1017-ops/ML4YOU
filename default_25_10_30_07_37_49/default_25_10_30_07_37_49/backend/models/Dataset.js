import mongoose from "mongoose";

const datasetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
  features: { type: [String], default: [] },
  targetColumn: { type: String, default: "" },
  rowCount: { type: Number, default: 0 }
});

const Dataset = mongoose.model("Dataset", datasetSchema);
export default Dataset;
