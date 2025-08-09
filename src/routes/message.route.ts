import express from "express";
import { sendMessage,getMessage, getChatHistory } from "../controllers/message.controller";
import fetchuser from "../middleware/fetchUser";
import checkChatAccess from "../middleware/checkChatSession";



const router = express.Router();

router.post("/send/:id", fetchuser, checkChatAccess ,sendMessage);
router.get("/getmessage/:userToChatid", fetchuser, getMessage);
router.get("/chat-history", fetchuser, getChatHistory)


export default router;
