import express from "express";
import fetchuser from "../middleware/fetchUser";
import { sendLunaChat, getLunaChats } from "../controllers/luna.controller";



const router = express.Router();

router.post("/send", fetchuser, sendLunaChat);
router.get("/get", fetchuser, getLunaChats);


export default router;