import { prop, getModelForClass, Ref } from "@typegoose/typegoose";
import { TimeStamps } from "@typegoose/typegoose/lib/defaultClasses";
import { User } from "./User";

export class Luna extends TimeStamps {
  @prop({ ref: () => User, required: true })
  public userId!: Ref<User>;

  @prop({ required: true })
  public userPrompt!: string;

  @prop({ required: true })
  public aiPrompt!: string;

  @prop({ default: Date.now })
  public createdAt?: Date;
}

const LunaModel = getModelForClass(Luna, {
  schemaOptions: {
    timestamps: true,
  },
});

export default LunaModel;
