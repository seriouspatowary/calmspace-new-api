import express from "express";
import fetchuser from "../middleware/fetchUser";
import { sendLunaChat, getLunaChats , clearChat} from "../controllers/luna.controller";



const router = express.Router();

router.post("/send", fetchuser, sendLunaChat);
router.get("/get", fetchuser, getLunaChats);
router.delete("/clear-chat",fetchuser, clearChat)


export default router;