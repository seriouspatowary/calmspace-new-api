import { prop, getModelForClass, Ref } from '@typegoose/typegoose';
import { TimeStamps } from '@typegoose/typegoose/lib/defaultClasses';
import { User } from './User';

class ChatSession extends TimeStamps {
  @prop({ ref: () => User, required: true })
  public userId!: Ref<User>;

  @prop({ ref: () => User, required: true })
  public counselorId!: Ref<User>;

  @prop({ required: true })
  public duration!: number;

  @prop({ required: true })
  public amount!: number;

  @prop({ default: Date.now })
  public startedAt!: Date;

  @prop()
  public expiredAt?: Date;

  @prop()
  public customCreatedAt?: Date;

  @prop({ default: false })
  public isExpired?: boolean;

  @prop({
    default: 1,
    min: 1,
    max: 3,
  })
  public sessionNumber!: number;
}

const ChatSessionModel = getModelForClass(ChatSession, {
  schemaOptions: { timestamps: true },
});

export default ChatSessionModel;
