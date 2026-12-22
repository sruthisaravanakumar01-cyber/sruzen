const express = require("express");
const router = express.Router();
const controller = require("../controllers/taskController");

router.get("/stats", controller.getStats);
router.route("/").get(controller.getTasks).post(controller.createTask);
router.route("/:id").get(controller.getTask).patch(controller.updateTask).delete(controller.deleteTask);

module.exports = router;
