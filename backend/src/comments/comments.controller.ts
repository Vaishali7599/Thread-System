import { Body, Controller, Get, Param, Post as HttpPost, Query } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('api/posts/:postId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @HttpPost()
  async create(@Param('postId') postId: string, @Body() dto: CreateCommentDto) {
    return this.commentsService.create(postId, dto);
  }

  @Get()
  async list(
    @Param('postId') postId: string,
    @Query('format') format?: 'flat' | 'nested',
  ) {
    if (format === 'flat') return this.commentsService.listFlat(postId);
    return this.commentsService.listNested(postId);
  }
}
