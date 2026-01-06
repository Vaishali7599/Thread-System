import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './comments.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PostsService } from '../posts/posts.service';

export type CommentNode = {
  _id: string;
  postId: string;
  text: string;
  parentCommentId: string | null;
  createdAt: string;
  replies: CommentNode[];
};

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private readonly commentModel: Model<CommentDocument>,
    private readonly postsService: PostsService,
  ) {}

  async create(postId: string, dto: CreateCommentDto) {
    // validate post exists
    await this.postsService.findById(postId);

    const postObjectId = new Types.ObjectId(postId);
    const parent = dto.parentCommentId ? new Types.ObjectId(dto.parentCommentId) : null;

    if (parent) {
      const parentExists = await this.commentModel
        .findOne({ _id: parent, postId: postObjectId })
        .lean();

      if (!parentExists) {
        throw new BadRequestException('Parent comment not found for this post');
      }
    }

    const created = await this.commentModel.create({
      postId: postObjectId,
      text: dto.text,
      parentCommentId: parent,
    });

    return created.toObject();
  }

  async listFlat(postId: string) {
    // validate post exists
    await this.postsService.findById(postId);

    return this.commentModel
      .find({ postId: new Types.ObjectId(postId) })
      .sort({ createdAt: 1 })
      .lean();
  }

  async listNested(postId: string): Promise<CommentNode[]> {
    const flat = await this.listFlat(postId);

    const byId = new Map<string, CommentNode>();
    const roots: CommentNode[] = [];

    for (const c of flat) {
      const id = String(c._id);
      byId.set(id, {
        _id: id,
        postId: String(c.postId),
        text: c.text,
        parentCommentId: c.parentCommentId ? String(c.parentCommentId) : null,
        createdAt: new Date(c.createdAt).toISOString(),
        replies: [],
      });
    }

    for (const node of byId.values()) {
      if (!node.parentCommentId) {
        roots.push(node);
      } else {
        const parent = byId.get(node.parentCommentId);
        if (parent) parent.replies.push(node);
        else roots.push(node); // fallback (shouldn't happen)
      }
    }

    // keep replies stable by createdAt (already sorted, but ensure local ordering)
    const sortTree = (nodes: CommentNode[]) => {
      nodes.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      for (const n of nodes) sortTree(n.replies);
    };
    sortTree(roots);

    return roots;
  }
}
