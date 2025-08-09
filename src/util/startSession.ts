import UserModel from "../models/User";
import ChatSessionModel from "../models/ChatSession";
import sendCustomEmail from "./sendMail";

export const startChatSession = async (
  userId: string,
  counselorId: string,
  amount: number
) => {
  const duration = 20; // in minutes
  const now = new Date();
  const expires = new Date(now.getTime() + duration * 60 * 1000);

  // Get last session for sessionNumber tracking
  const lastSession = await ChatSessionModel.findOne({
    userId,
    counselorId,
  }).sort({ sessionNumber: -1 });

  const nextSessionNumber = lastSession?.sessionNumber
    ? (lastSession.sessionNumber % 3) + 1
    : 1;

  // Check if a session already exists (not expired)
  let existingSession = await ChatSessionModel.findOne({
    userId,
    counselorId,
    isExpired: false,
  }).sort({ startedAt: -1 });

  if (existingSession) {
    if (amount === 99) {
      existingSession.customCreatedAt = now;
      existingSession.sessionNumber = 1;
    }

    existingSession.amount = amount;
    existingSession.duration = duration;
    existingSession.startedAt = now;
    existingSession.expiredAt = expires;
    existingSession.sessionNumber = nextSessionNumber;

    await existingSession.save();
    return existingSession;
  }

  // Create new session
  const newSession = new ChatSessionModel({
    userId,
    counselorId,
    amount,
    duration,
    startedAt: now,
    expiredAt: expires,
    customCreatedAt: now,
    sessionNumber: nextSessionNumber,
  });

  await newSession.save();

  // Fetch counselor and user info
  const counselor = await UserModel.findById(counselorId);
  const user = await UserModel.findById(userId);

  // Format to IST
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  const startedAtIST = now.toLocaleString("en-IN", options);
  const expiredAtIST = expires.toLocaleString("en-IN", options);

  if (counselor && counselor.email) {
    // Email HTML Template with user name
    const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>QuickBoost Session Notification</title>
    </head>
    <body>
      <div style="font-family: Helvetica, Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="margin: 30px auto; width: 80%; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <div style="border-bottom: 2px solid #0074D9; padding-bottom: 10px; margin-bottom: 20px;">
            <h1 style="color: #0074D9; margin: 0;">Calmspace</h1>
          </div>
          <p style="font-size: 1.1em;">Hi ${counselor.name || "Counselor"},</p>
          <p>Good news! A <strong>QuickBoost</strong> session has been booked for you.</p>
          <p><strong>Booked By:</strong> ${user?.name || "A Calmspace User"}</p>
          <p><strong>Session Details:</strong></p>
          <ul style="padding-left: 20px;">
            <li>Start Time: ${startedAtIST}</li>
            <li>End Time: ${expiredAtIST}</li>
          </ul>
          <p>Please log in to your counselor dashboard to view more details.</p>
          <p style="margin-top: 30px;">Regards,<br />Calmspace Team</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">Disclaimer: This is an automated email from Calmspace. Please do not reply directly to this email.</p>
        </div>
      </div>
    </body>
    </html>
    `;

    await sendCustomEmail(
      counselor.email,
      "QuickBoost Session Booked",
      htmlTemplate
    );
  }

  return newSession;
};
