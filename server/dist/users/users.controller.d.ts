import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(user: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        phone: string;
        avatar: string;
        role: string;
        walletBalance: number;
    }>;
    updateProfile(user: any, updateDto: {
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
    uploadAvatar(user: any, file: Express.Multer.File): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        phone: string;
        avatar: string;
        role: string;
        walletBalance: number;
    }>;
}
