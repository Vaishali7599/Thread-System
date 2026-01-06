import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from './posts.schema';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(@InjectModel(Post.name) private readonly postModel: Model<PostDocument>) {}

  async create(dto: CreatePostDto): Promise<Post> {
    const created = await this.postModel.create(dto);
    return created.toObject();
  }

  async findById(id: string): Promise<Post> {
    const post = await this.postModel.findById(id).lean();
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async list(): Promise<Post[]> {
    // newest first
    return this.postModel.find().sort({ createdAt: -1 }).lean();
  }
}
