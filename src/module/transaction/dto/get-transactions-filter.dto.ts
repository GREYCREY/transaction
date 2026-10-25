import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

// ?userIds=a приходит строкой, ?userIds=a&userIds=b — массивом
const toArray = ({ value }: { value: unknown }) =>
  value === undefined ? undefined : [value].flat();
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { TransactionStatus, TransactionType } from '../transaction.types.js';

export class GetTransactionsFilterDto {
  @ApiProperty({
    description: 'Идентификаторы транзакций',
    type: [String],
    required: false,
  })
  @Transform(toArray)
  @IsString({ each: true })
  @IsOptional()
  @Expose()
  ids?: string[];

  @ApiProperty({
    description: 'Идентификаторы пользователей',
    type: [String],
    required: false,
  })
  @Transform(toArray)
  @IsString({ each: true })
  @IsOptional()
  @Expose()
  userIds?: string[];

  @ApiProperty({
    description: 'Сумма',
    type: [String],
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  amounts?: string[];

  @ApiProperty({
    description: 'Тип транзакции',
    required: false,
    enum: TransactionType,
  })
  @Expose()
  @IsOptional()
  @IsEnum(TransactionType)
  transactionType?: TransactionType;

  @ApiProperty({
    description: 'Статус транзакции',
    required: false,
    enum: TransactionStatus,
  })
  @Expose()
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiProperty({
    type: Number,
    required: false,
    example: 20,
  })
  @IsOptional()
  @IsNumber()
  readonly take?: number;

  @ApiProperty({
    type: Number,
    required: false,
    example: 20,
  })
  @IsOptional()
  @IsNumber()
  readonly skip?: number;
}
