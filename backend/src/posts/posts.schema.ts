import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PostDocument = HydratedDocument<Post>;

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class Post {
  @Prop({ required: true, trim: true, maxlength: 200 })
  title!: string;

  @Prop({ required: true, trim: true, maxlength: 20000 })
  content!: string;

  @Prop()
  createdAt!: Date;
}

export const PostSchema = SchemaFactory.createForClass(Post);
