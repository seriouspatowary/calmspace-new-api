import express from "express";
import { getBlogs, getBlogById } from "../controllers/blog.controller";
import fetchuser from "../middleware/fetchUser";

const router = express.Router();

router.get("/",  getBlogs);
router.get("/:id",  getBlogById);

export default router;
