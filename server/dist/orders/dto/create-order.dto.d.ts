export declare class OrderItemDto {
    productId: string;
    quantity: number;
}
export declare class DeliveryAddressDto {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
}
export declare class CreateOrderDto {
    items: OrderItemDto[];
    deliveryAddress: DeliveryAddressDto;
    paymentMethod: string;
    couponCode?: string;
}
