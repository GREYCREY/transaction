import { TransactionType } from "../../module/transaction/transaction.types.js";

export type ChangeBalanceParams = {
  userId?: string;
  balance: string;
  transactionType: TransactionType;
};
