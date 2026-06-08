import { Model } from 'mongoose';
import { UserDocument } from './schemas/user.schema';
import { CloudinaryService } from '../common/cloudinary.service';
export declare class UsersService {
    private userModel;
    private cloudinaryService;
    constructor(userModel: Model<UserDocument>, cloudinaryService: CloudinaryService);
    getProfile(userId: string): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        phone: string;
        avatar: string;
        role: string;
        walletBalance: number;
    }>;
    updateProfile(userId: string, updateData: {
        name?: string;
        phone?: string;
    }): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        phone: string;
        avatar: string;
        role: string;
        walletBalance: number;
    }>;
    updateAvatar(userId: string, file: Express.Multer.File): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        phone: string;
        avatar: string;
        role: string;
        walletBalance: number;
    }>;
}
