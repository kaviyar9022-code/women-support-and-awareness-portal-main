import mongoose from "mongoose";

function isHttpUrl(value) {
  if (!value) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  category: {
    type: String,
    required: true,
    trim: true,
    enum: ["Rights", "Scheme", "Helpline", "Organization"]
  },
  description: { type: String, required: true, minlength: 20, maxlength: 2000, trim: true },
  contactNumber: { type: String, trim: true, maxlength: 60, default: "" },
  websiteLink: {
    type: String,
    trim: true,
    maxlength: 2048,
    default: "",
    validate: { validator: isHttpUrl, message: "Website link must be a valid HTTP or HTTPS URL" }
  },
  dateAdded: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Resource", resourceSchema);
