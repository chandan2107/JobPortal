const express = require("express");
const router = express.Router();

const { protect, requireEmailVerified } = require("../middleware/authMiddleware");
const {
  saveJob,
  unsaveJob,
  getMySavedJobs,
} = require("../controllers/savedJobController");

router.post("/:jobId", protect, requireEmailVerified, saveJob);
router.delete("/:jobId", protect, unsaveJob);
router.get("/my", protect, getMySavedJobs);

module.exports = router;