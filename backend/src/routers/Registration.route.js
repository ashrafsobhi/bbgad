import express from "express";
import * as registrationController from "../modules/Registration.module.js";

const router = express.Router();

router.post("/save-registration", registrationController.saveRegistration);
router.get("/get-registration", registrationController.getRegistration);
router.delete("/delete-registration/:id", registrationController.deleteRegistration);

export default router;
