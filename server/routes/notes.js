const router = require("express").Router();
const noteController = require("../controllers/noteController");
const protect = require("../middleware/auth");

router.delete("/:id", protect, noteController.remove);

module.exports = router;