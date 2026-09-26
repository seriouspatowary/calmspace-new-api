import { prop, getModelForClass, Ref } from "@typegoose/typegoose";
import { User } from "../models/User";

export class ProgressBar {
  @prop({ ref: () => User, required: true, unique: true })
  userId!: Ref<User>;

  @prop({ type: () => Number, default: null })
  QuestionScore!: number | null;

  @prop({ type: () => Number, default: 100 })
  counselorScore!: number;

  @prop({ type: () => Date, default: null })
  scoreSetAt!: Date | null;
}

const ProgressBarModel = getModelForClass(ProgressBar);

export default ProgressBarModel;