import { Request, Response } from "express";
import BlockUserModel from "../models/BlockUser";

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}


export const BlockUser = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const blockedBy = req.user?.id;
    const { blockUser, reason } = req.body;

    console.log("blockby:",blockedBy)
    console.log("blockuser:",blockUser)

    if (!blockedBy) {
      res.status(401).json({
        status_code: 401,
        message: "Unauthorized",
      });
      return;
    }

    if (!blockUser) {
      res.status(400).json({
        status_code: 400,
        message: "blockUser required",
      });
      return;
    }

    if (blockedBy === blockUser) {
      res.status(400).json({
        status_code: 400,
        message: "You cannot block yourself",
      });
      return;
    }

    // 🔍 Check if record already exists
    const existingBlock = await BlockUserModel.findOne({
      blockedBy,
      blockUser,
    });

    if (existingBlock) {
      if (existingBlock.isBlocked) {
        res.status(400).json({
          status_code: 400,
          message: "User already blocked",
        });
        return;
      }

      // Previously unblocked → block again
      existingBlock.isBlocked = true;
      if (reason) existingBlock.reason = reason;

      await existingBlock.save();

      res.status(201).json({
        status_code: 201,
        message: "Blocked successfully",
      });
      return;
    }

    // ✅ Create new block
    const newBlock = new BlockUserModel({
      blockedBy,
      blockUser,
      reason,
      isBlocked: true,
    });

    await newBlock.save();

    res.status(201).json({
      status_code: 201,
      message: "Blocked successfully",
    });

  } catch (error) {
    console.error("Error in BlockUser:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};


export const UnblockUser = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const blockedBy = req.user?.id;
    const { blockUser } = req.body;

    if (!blockedBy) {
      res.status(401).json({
        status_code: 401,
        message: "Unauthorized",
      });
      return;
    }

    if (!blockUser) {
      res.status(400).json({
        status_code: 400,
        message: "blockUser required",
      });
      return;
    }

    const updatedBlock = await BlockUserModel.findOneAndUpdate(
      { blockedBy, blockUser },
      { isBlocked: false },
      { new: true }
    );

    if (!updatedBlock) {
      res.status(404).json({
        status_code: 404,
        message: "Block record not found",
      });
      return;
    }

    res.status(200).json({
      status_code: 201,
      message: "User unblocked successfully",
     
    });

  } catch (error) {
    console.error("Error in UnblockUser:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};

export const CheckUserBlocked = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const blockedBy = req.user?.id;
    const { id: blockUser } = req.params;

    if (!blockedBy) {
      res.status(401).json({
        status_code: 401,
        message: "Unauthorized",
      });
      return;
    }

    if (!blockUser) {
      res.status(400).json({
        status_code: 400,
        message: "User id is required",
      });
      return;
    }

    const existingBlock = await BlockUserModel.findOne({
      blockedBy,
      blockUser,
      isBlocked: true, // ✅ only active block
    });

    res.status(200).json({
      isBlocked: !!existingBlock,
    });

  } catch (error) {
    console.error("Error in CheckUserBlocked:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};

export const GetBlockedUsers = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const blockedBy = req.user?.id;

    if (!blockedBy) {
      res.status(401).json({
        status_code: 401,
        message: "Unauthorized",
      });
      return;
    }

    const blockedUsers = await BlockUserModel.find({
      blockedBy,
      isBlocked: true, 
    }).populate("blockUser", "name email profilePic"); 
    

    res.status(200).json({
      total: blockedUsers.length,
      data: blockedUsers,
    });

  } catch (error) {
    console.error("Error in GetBlockedUsers:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};
