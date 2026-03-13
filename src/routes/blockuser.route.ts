import express from "express";
import fetchuser from "../middleware/fetchUser";
import { BlockUser, CheckUserBlocked, UnblockUser ,GetBlockedUsers,reportUser} from "../controllers/blockUser.controller";

const router = express.Router();

router.post("/", fetchuser, BlockUser);
router.patch("/unblock",fetchuser,UnblockUser);
router.get("/:id", fetchuser, CheckUserBlocked);
router.get("/", fetchuser, GetBlockedUsers);
router.post("/report", fetchuser, reportUser);




export default router;
