import express from "express"
import AutomationController from "../controller/Automation.controller.js"
const router = express.Router()
const automationController = new AutomationController()

router.post("/chat", automationController.chat.bind(automationController))

export default router