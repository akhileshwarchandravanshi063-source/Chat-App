import express from "express";
import { sendMessage, getMessage, getSidebar } from "../controllers/message.controllers.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/get-sidebar", protectRoute, getSidebar);

router.get("/:id", protectRoute, getMessage);

router.post("/send-message", protectRoute, sendMessage);




export default router;

