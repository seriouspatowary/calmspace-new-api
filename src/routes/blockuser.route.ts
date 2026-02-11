import express from "express";
import fetchuser from "../middleware/fetchUser";
import { BlockUser, CheckUserBlocked, UnblockUser ,GetBlockedUsers} from "../controllers/blockUser.controller";

const router = express.Router();

router.post("/", fetchuser, BlockUser);
router.patch("/unblock",fetchuser,UnblockUser);
router.get("/:id", fetchuser, CheckUserBlocked);
router.get("/", fetchuser, GetBlockedUsers);




export default router;
