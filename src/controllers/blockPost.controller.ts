import { Request, Response } from "express";
import BlockPostModel from "../models/BlockPost";
import PostModel from "../models/Comunity";

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

export const reportPost = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const blockBy = req.user?.id;
    const { postId, reason } = req.body;

    // 🔒 Check auth
    if (!blockBy) {
      res.status(401).json({
        status_code: 401,
        message: "Unauthorized",
      });
      return;
    }

    // 📌 Validate postId
    if (!postId) {
      res.status(400).json({
        status_code: 400,
        message: "postId required",
      });
      return;
    }

    // 🔍 Find post to get owner (blockUser)
    const post = await PostModel.findById(postId);

    if (!post) {
      res.status(404).json({
        status_code: 404,
        message: "Post not found",
      });
      return;
    }

    const blockUser = post.userId.toString();

    // 🚫 Prevent self-report
    if (blockBy === blockUser) {
      res.status(400).json({
        status_code: 400,
        message: "You cannot report your own post",
      });
      return;
    }

    // 🔍 Check if already reported/blocked
    const existingReport = await BlockPostModel.findOne({
      blockBy,
      postId,
    });

    if (existingReport) {
      if (existingReport.isBlocked) {
        res.status(400).json({
          status_code: 400,
          message: "Post already reported",
        });
        return;
      }

      // Previously unblocked → report again
      existingReport.isBlocked = true;
      if (reason) existingReport.reason = reason;

      await existingReport.save();

      res.status(201).json({
        status_code: 201,
        message: "Post reported successfully",
      });
      return;
    }

    // ✅ Create new report
    const newReport = new BlockPostModel({
      blockBy,
      postId,
      blockUser,
      reason,
      isBlocked: true,
    });

    await newReport.save();

    res.status(201).json({
      status_code: 201,
      message: "Post reported successfully",
    });

  } catch (error) {
    console.error("Error in reportPost:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};