import { Request, Response } from "express";
import MessageModel from "../models/Message";
import { getReceiverSocketId ,io} from "../lib/socket";
import ChatSessionModel from "../models/ChatSession";


interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

export const sendMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
      const senderId = req.user?.id;
      const { text} = req.body;
      const { id: receiverId } = req.params;

      const newMessage = new MessageModel({
            senderId,
            receiverId,
            text   
        });
        await newMessage.save();
        const ReceiverSocketId = getReceiverSocketId(receiverId)
        if (ReceiverSocketId) {
            io.to(ReceiverSocketId).emit("newMessage",newMessage)
        }

        res.status(200).json(newMessage)
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
}
export const getMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
        const { userToChatid } = req.params;
        const myId = req.user?.id;
        const messages = await MessageModel.find({
            $or: [
                 {senderId: myId, receiverId: userToChatid},
                 {senderId:userToChatid,receiverId:myId}
             ]

        });
        res.status(200).json(messages);
    } catch (error) {
         console.log("Error in getMessage Controller:", error)
         res.status(500).json({message:"Internal Server Error"})
    }
}



export const getChatHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(400).json({ message: 'User ID not found in token' });
      return;
    }

    const chatHistory = await ChatSessionModel.find({ userId })
      .populate('counselorId', 'name') 
      .sort({ startedAt: -1 });

    const formattedHistory = chatHistory.map(session => ({
      counselorName: (session.counselorId as any).name,
      startedAt: session.startedAt,
      amount: session.amount,
      duration: session.duration,
      sessionNumber: session.sessionNumber
    }));

    res.status(200).json(formattedHistory);
  } catch (error) {
    console.log("Error in getChatHistory Controller:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
