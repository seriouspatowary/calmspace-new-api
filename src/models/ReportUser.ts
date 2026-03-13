import { prop, getModelForClass, Ref, index } from "@typegoose/typegoose";
import { User } from "./User";

@index({ reportBy: 1, reportUser: 1 }, { unique: true })
class ReportUser {

  // User who reported
  @prop({ ref: () => User, required: true })
  public reportBy!: Ref<User>;

  // User who is reported
  @prop({ ref: () => User, required: true })
  public reportUser!: Ref<User>;

  // Optional reason for report
  @prop()
  public reason?: string;

  // Report status
  @prop({ default: true })
  public isActive!: boolean;

  // createdAt & updatedAt handled by timestamps
  @prop({ default: Date.now })
  public createdAt?: Date;

  @prop({ default: Date.now })
  public updatedAt?: Date;
}

const ReportUserModel = getModelForClass(ReportUser, {
  schemaOptions: { timestamps: true },
});

export default ReportUserModel;