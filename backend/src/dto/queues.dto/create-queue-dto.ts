import { IsOptional, IsString, Length } from 'class-validator';

export class CreateQueueDto {
  @IsOptional()
  @IsString()
  @Length(0, 200)
  info?: string | null;
}
