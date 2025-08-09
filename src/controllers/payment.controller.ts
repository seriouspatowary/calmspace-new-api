import { Request, Response } from "express";
import PaymentModel from "../models/Payment";
import { startChatSession } from "../util/startSession"
import ChatSessionModel from "../models/ChatSession";
    
    
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}






export const getPaymentStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const counselorId = req.params.counselorId;

    const chatSession = await ChatSessionModel.findOne({ userId, counselorId });

    if (!chatSession) {
      res.status(404).json({
        status_code: 404,
        message: "Chat session not found",
      });
      return;
    }

    const { expiredAt, startedAt, sessionNumber, customCreatedAt } = chatSession;

    if (!expiredAt) {
      res.status(400).json({
        status_code: 400,
        message: "Chat session does not have an expiration time.",
      });
      return;
    }

    const now = new Date();
    const isExpired = now > expiredAt;

    // Format to IST
    const options: Intl.DateTimeFormatOptions = {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };

    const startedAtIST = startedAt.toLocaleString("en-IN", options);
    const expiredAtIST = expiredAt.toLocaleString("en-IN", options);
    const firstSessionTime = customCreatedAt?.toLocaleString("en-IN", options);


    res.status(200).json({
      isExpired,
      startedAt: startedAtIST,
      expiredAt: expiredAtIST,
      sessionNumber,
      firstSessionTime

    });

  } catch (error) {
    console.error("Error in getPaymentStatus:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};

