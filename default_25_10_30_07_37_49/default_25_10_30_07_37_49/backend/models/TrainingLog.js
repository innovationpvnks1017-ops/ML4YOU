import mongoose from "mongoose";

const learningTypes = ["Supervised", "Unsupervised", "NLP", "CV"];

const trainingLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", required: true },
  modelName: { type: String, required: true },
  learningType: { type: String, enum: learningTypes, required: true },
  metrics: { type: Object, default: {} },
  timestamp: { type: Date, default: Date.now }
});

const TrainingLog = mongoose.model("TrainingLog", trainingLogSchema);
export default TrainingLog;
