import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class Comment {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  postId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 10000 })
  text!: string;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  parentCommentId!: Types.ObjectId | null;

  @Prop()
  createdAt!: Date;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
