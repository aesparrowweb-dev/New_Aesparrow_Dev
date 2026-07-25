import { PartialType } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';

/** All Create fields become optional; status transitions go through dedicated endpoints. */
export class UpdateBlogDto extends PartialType(CreateBlogDto) {}
