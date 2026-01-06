import { IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  text!: string;

  @IsOptional()
  @IsMongoId()
  parentCommentId?: string | null;
}
