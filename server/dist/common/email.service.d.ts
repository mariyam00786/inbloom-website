import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private configService;
    private transporter;
    constructor(configService: ConfigService);
    sendOrderConfirmation(to: string, order: any, user: any): Promise<void>;
    sendOrderShipped(to: string, order: any): Promise<void>;
}
