import { Router } from "express";
import Resource from "../models/Resource.js";
import requireAdmin from "../middleware/requireAdmin.js";
import requireCsrf from "../middleware/requireCsrf.js";

const router = Router();
const validCategories = ["Rights", "Scheme", "Helpline", "Organization"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Public: list resources, with optional search and category filter.
router.get("/", async (req, res, next) => {
  try {
    const { search = "", category = "" } = req.query;
    const filter = {};
    if (typeof category !== "string" || (category && category !== "All" && !validCategories.includes(category))) {
      return res.status(400).json({ success: false, message: "Invalid resource category" });
    }
    if (category && category !== "All") filter.category = category;
    if (typeof search !== "string") {
      return res.status(400).json({ success: false, message: "Search must be a string" });
    }
    const normalizedSearch = search.trim().slice(0, 100);
    if (normalizedSearch) {
      const safeSearch = escapeRegex(normalizedSearch);
      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } }
      ];
    }
    const resources = await Resource.find(filter).sort({ dateAdded: -1 });
    res.json({ success: true, count: resources.length, data: resources });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, data: resource });
  } catch (error) { next(error); }
});

// Admin-only create, update and delete.
router.post("/", requireAdmin, requireCsrf, async (req, res, next) => {
  try {
    const { title, category, description, contactNumber, websiteLink } = req.body || {};
    const resource = await Resource.create({ title, category, description, contactNumber, websiteLink });
    res.status(201).json({ success: true, data: resource });
  } catch (error) { next(error); }
});

router.put("/:id", requireAdmin, requireCsrf, async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });
    const { title, category, description, contactNumber, websiteLink } = req.body || {};
    resource.set({ title, category, description, contactNumber, websiteLink });
    await resource.save();
    res.json({ success: true, data: resource });
  } catch (error) { next(error); }
});

router.delete("/:id", requireAdmin, requireCsrf, async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });
    res.json({ success: true, message: "Resource deleted" });
  } catch (error) { next(error); }
});

export default router;
