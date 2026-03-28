import { Request, Response } from "express";
import LunaModel from "../models/Luna";


interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}


export const sendLunaChat = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const { userPrompt, aiPrompt } = req.body;
  const userId = req.user?.id;

  if (!userPrompt || !aiPrompt) {
    res.status(400).json({
      status_code: 400,
      message: "userPrompt and aiPrompt are required",
    });
    return;
  }

  try {
    const lunaChat = new LunaModel({
      userId,
      userPrompt,
      aiPrompt,
    });

    await lunaChat.save();

    res.status(200).json({
      status_code: 200,
      message: "Luna chat saved successfully"
    });
  } catch (error) {
    console.error("Error in sendLunaChat:", error);
    res.status(500).json({
      status_code: 500,
      message: "Error in saving Luna chat",
    });
  }
};

export const getLunaChats = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    const chats = await LunaModel.find({ userId })
      .select("userPrompt aiPrompt createdAt") // 👈 only these fields
      .sort({ createdAt: -1 });

    res.status(200).json({
      status_code: 200,
      data: chats,
    });
  } catch (error) {
    console.error("Error in getLunaChats:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};


export const clearChat = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const userId = req.user?.id;

  try {
     await LunaModel.deleteMany({ userId });
    res.status(200).json({
      status_code: 200,
      message: "Luna chat cleared successfully"
    });
  } catch (error) {
    console.error("Error in clearChat:", error);
    res.status(500).json({
      status_code: 500,
      message: "Error in clearing Luna chat",
    });
  }
};