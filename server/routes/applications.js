const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/applicationController");
const noteController = require("../controllers/noteController");
const protect = require("../middleware/auth");
const validate = require("../middleware/validate");
const { STATUSES } = require("../models/Application");

const applicationRules = [
  body("company").trim().notEmpty().withMessage("Company is required"),
  body("role").trim().notEmpty().withMessage("Role is required"),
  body("status").optional().isIn(STATUSES).withMessage("Invalid status"),
  body("deadline").optional({ values: "falsy" }).isISO8601().withMessage("Deadline must be a valid date"),
  body("appliedDate").optional({ values: "falsy" }).isISO8601().withMessage("Applied date must be a valid date"),
  body("link").optional({ values: "falsy" }).isURL().withMessage("Link must be a valid URL"),
];

const noteRules = [
  body("text").trim().notEmpty().withMessage("Note text is required"),
  body("text").isLength({ max: 1000 }).withMessage("Note is too long"),
];

router.use(protect);

router.get("/stats", controller.stats);

router.route("/").get(controller.list).post(applicationRules, validate, controller.create);

router
  .route("/:id")
  .get(controller.getOne)
  .put(applicationRules, validate, controller.update)
  .delete(controller.remove);

router
  .route("/:id/notes")
  .get(noteController.list)
  .post(noteRules, validate, noteController.create);

module.exports = router;