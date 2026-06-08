import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getStats(): Promise<{
        totalOrders: number;
        totalRevenue: number;
        totalProducts: number;
        totalUsers: number;
    }>;
}
