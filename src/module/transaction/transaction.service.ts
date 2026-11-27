import { Injectable } from '@nestjs/common';
import { TransactionRepository } from './transaction.repository.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto.js';
import {
  BalanceChanedStatus,
  EventBalanceChangedData,
  EventNameEnum,
  EventTransactionSavedData,
  TransactionStatus,
  TransactionType,
} from './transaction.types.js';
import { TransactionEntity } from './entities/transaction.entity.js';
import { KafkaService } from '../../config/kafka/kafka.service.js';

@Injectable()
export class TransactionService {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly kafkaService: KafkaService,
  ) {}

  async create(params: CreateTransactionDto): Promise<void> {
    const { userId, amount, transactionType, recipient } = params;
    if (transactionType == TransactionType.TRANSFER && recipient) {
      return await this.createTransferTransaction(params);
    }
    const transaction = await this.transactionRepository.createTransaction({
      userId,
      amount,
      type: transactionType,
    });
    const data: EventTransactionSavedData = {
      userId,
      amount,
      transactionId: transaction.id,
      transactionType,
    };
    await this.publishTransaction(data);
  }

  async createTransferTransaction(params: CreateTransactionDto): Promise<void> {
    const { userId, amount, transactionType, recipient } = params;

    const transactionWithdrawl =
      await this.transactionRepository.createTransaction({
        userId,
        amount: '-' + amount,
        type: transactionType,
      });

    const dataWithdrawl: EventTransactionSavedData = {
      userId,
      amount,
      transactionId: transactionWithdrawl.id,
      transactionType: TransactionType.WITHDRAWL,
      recipient,
    };

    await this.publishTransaction(dataWithdrawl);
  }

  async updateStatus(params: EventBalanceChangedData): Promise<void> {
    const { transactionId, status, recipient, amount } = params;

    const transactionStatus =
      status == BalanceChanedStatus.FAILED
        ? TransactionStatus.FAILED
        : TransactionStatus.COMPLETED;

    await this.transactionRepository.updateStatus(
      transactionId,
      transactionStatus,
    );

    if (status === BalanceChanedStatus.COMPLETED && recipient && amount) {
      await this.creditRecipient(recipient, amount);
    }
  }

  private async creditRecipient(userId: string, amount: string): Promise<void> {
    const { id } = await this.transactionRepository.createTransaction({
      userId,
      amount,
      type: TransactionType.TRANSFER,
    });
    await this.publishTransaction({
      userId,
      amount,
      transactionId: id,
      transactionType: TransactionType.DEPOSIT,
    });
  }

  private async publishTransaction(data: EventTransactionSavedData): Promise<void> {
    await this.kafkaService.produce({
      eventName: EventNameEnum.TransactionSaved,
      data,
    });
  }

  async getTransaction(id: string): Promise<TransactionEntity | null> {
    return this.transactionRepository.findById(id);
  }

  async getTransactions(params: GetTransactionsFilterDto): Promise<{
    items: TransactionEntity[];
    total: number;
  }> {
    return this.transactionRepository.findByParams(params);
  }
}
