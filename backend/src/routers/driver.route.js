import express from "express";
import * as driverController from "../modules/driver.module.js";

const router = express.Router();

router.post("/register-driver", driverController.registerDriver);
router.get("/get-drivers", driverController.getDrivers);
router.put("/update-driver/:id", driverController.updateDriver);
router.delete("/delete-driver/:id", driverController.deleteDriver);

export default router;