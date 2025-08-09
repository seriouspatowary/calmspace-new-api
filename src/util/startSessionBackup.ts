import ChatSessionModel from "../models/ChatSession";

export const startChatSession = async (
  userId: string,
  counselorId: string,
  amount: number
) => {
  const duration = 20; // in minutes
  const now = new Date();
  const expires = new Date(now.getTime() + duration * 60 * 1000);

  // Get last 24-hour sessions
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000); // last 24 hrs
  const recentSessions = await ChatSessionModel.find({
    userId,
    counselorId,
    startedAt: { $gte: since },
  });

  const totalDuration = recentSessions.reduce((sum, s) => sum + s.duration, 0);


  if (totalDuration >= 60) {
    const latestSession = recentSessions[0];
    const lastExpiredAt = latestSession?.expiredAt?.getTime() ?? now.getTime();
    const nextAvailable = new Date(lastExpiredAt + 24 * 60 * 60 * 1000);
    const waitMs = nextAvailable.getTime() - now.getTime();
    const waitHours = (waitMs / (1000 * 60 * 60)).toFixed(1);
    throw new Error(
      `You've reached the 1-hour limit with this counselor. Try again in ${waitHours} hour(s).`
    );
  }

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
    // Update existing session with incremented sessionNumber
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
    sessionNumber: nextSessionNumber,
  });

  await newSession.save();

  return newSession;
};
