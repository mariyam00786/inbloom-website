import { Model } from 'mongoose';
import { WalletTransactionDocument } from './schemas/wallet-transaction.schema';
import { UserDocument } from '../users/schemas/user.schema';
import { OrderDocument } from '../orders/schemas/order.schema';
export declare class WalletService {
    private walletTxModel;
    private userModel;
    private orderModel;
    constructor(walletTxModel: Model<WalletTransactionDocument>, userModel: Model<UserDocument>, orderModel: Model<OrderDocument>);
    getWalletInfo(userId: string): Promise<any>;
    payWithWallet(userId: string, orderId: string, amount: number): Promise<void>;
    creditWallet(userId: string, amount: number, description: string): Promise<void>;
}
