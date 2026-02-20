import { prop, getModelForClass, Ref, index } from "@typegoose/typegoose";
import { User } from "./User";
import { Post } from "./Comunity";

@index({ blockBy: 1, postId: 1 }, { unique: true })
class BlockPost {

  // User who blocked the post
  @prop({ ref: () => User, required: true })
  public blockBy!: Ref<User>;

  // The post that is blocked
  @prop({ ref: () => Post, required: true })
  public postId!: Ref<Post>;

  // The owner of the post (whose post is blocked)
  @prop({ ref: () => User, required: true })
  public blockUser!: Ref<User>;

  // Optional reason
  @prop()
  public reason?: string;

  @prop({ default: true })
  public isBlocked!: boolean;
}

const BlockPostModel = getModelForClass(BlockPost, {
  schemaOptions: { timestamps: true },
});

export default BlockPostModel;