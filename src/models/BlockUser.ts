import { prop, getModelForClass, Ref, index } from "@typegoose/typegoose";
import { User } from "./User";

@index({ blockedBy: 1, blockUser: 1 }, { unique: true })
class BlockUser {

  // User who blocked
  @prop({ ref: () => User, required: true })
  public blockedBy!: Ref<User>;

  // User who is blocked
  @prop({ ref: () => User, required: true })
  public blockUser!: Ref<User>;

  // Optional reason
  @prop()
  public reason?: string;

  // Block status
  @prop({ default: true })
  public isBlocked!: boolean;

  @prop({ default: Date.now })
  public createdAt?: Date;

  @prop({ default: Date.now })
  public updatedAt?: Date;
}

const BlockUserModel = getModelForClass(BlockUser, {
  schemaOptions: { timestamps: true },
});

export default BlockUserModel;
