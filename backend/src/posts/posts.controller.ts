import { Body, Controller, Get, Param, Post as HttpPost } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';

@Controller('api/posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @HttpPost()
  async create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @Get()
  async list() {
    return this.postsService.list();
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.postsService.findById(id);
  }
}
