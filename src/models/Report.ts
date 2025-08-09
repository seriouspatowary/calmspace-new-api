import { prop, getModelForClass, Ref } from '@typegoose/typegoose';
import { User } from './User';

class Report {
  @prop({ ref: () => User, required: true })
  public userId!: Ref<User>;

  @prop({ required: true })
  public reportContent!: string;

  @prop({ default: Date.now })
  public createdAt?: Date;

  @prop({ default: Date.now })
  public updatedAt?: Date;
}

const ReportModel = getModelForClass(Report, {
  schemaOptions: { timestamps: true },
});

export default ReportModel;
