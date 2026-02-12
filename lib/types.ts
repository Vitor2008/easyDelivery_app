export type Currency = 'BRL'
export type Money = { amount: number; currency: Currency }

export type OrderType = 'delivery' | 'pickup'
export type Channel = 'own_app' | 'website' | 'whatsapp' | 'phone' | 'marketplace'
export type PaymentMethod = 'pix' | 'card_online' | 'card_on_delivery' | 'cash' | 'voucher'
export type PaymentStatus = 'pending' | 'authorized' | 'captured' | 'refunded' | 'failed' | 'canceled'
export type OrderStatus =
  | 'NEW' | 'ACCEPTED' | 'PREPARING' | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'RETURNED' | 'CANCELED'

export type Address = {
  line1: string; number?: string; district?: string; city?: string;
  state?: string; postalCode?: string; reference?: string
}

export type Customer = {
  id?: string; name: string; phone?: string; email?: string; address?: Address
}

export type Courier = {
  id: string; name: string; vehicle?: 'bike' | 'motorcycle' | 'car' | 'on_foot';
  phone?: string; rating?: number; active?: boolean
}

export type Category = { id: string; name: string; position: number; active: boolean }

export type ProductOption = { id: string; name: string; priceDelta?: Money }

export type Product = {
  id: string; name: string; categoryId: string; price: Money; sku?: string;
  description?: string; imageUrl?: string; tags?: string[];
  options?: ProductOption[]; active: boolean
}

export type OrderItem = {
  productId: string; name: string; quantity: number; unitPrice: Money;
  options?: { id: string; name: string; priceDelta?: Money }[];
  notes?: string; lineTotal: Money
}

export type SLA = {
  prepTargetMin: number; deliveryTargetMin?: number; warnThresholdPct?: number
}

export type TimelineEvent = {
  id: string; type: string; at: string; message?: string
}

export type Order = {
  id: string; code: string; channel: Channel; type: OrderType; status: OrderStatus;
  items: OrderItem[]; customer: Customer; courierId?: string;
  amounts: {
    subtotal: Money; deliveryFee?: Money; discount?: Money;
    total: Money; currency: Currency
  };
  paymentMethod: PaymentMethod; paymentStatus: PaymentStatus;
  createdAtUTC: string; acceptedAtUTC?: string; updatedAtUTC?: string;
  timeline: TimelineEvent[];
  sla: SLA; rawProviderJSON?: string | unknown
}

export type DeliveryFeeMode = 'fixed' | 'per_km' | 'tiered'

export type DeliveryFeeRule = {
  mode: DeliveryFeeMode; fixed?: Money; perKm?: number;
  tiers?: { upToKm: number; fee: Money }[];
  minOrder?: Money; freeAbove?: Money
}

export type Settings = {
  typesEnabled: { delivery: boolean; pickup: boolean };
  fees: DeliveryFeeRule;
  payments: {
    pix: boolean; pixKey?: string; card_online: boolean;
    cash: boolean; card_on_delivery: boolean; voucher: boolean
  };
  behavior: { autoAccept: boolean; soundOnNewOrder: boolean; requirePhone: boolean };
  notifications: { alertEmail?: string; webhookUrl?: string };
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type Company = {
  name: string; legalName?: string; document?: string;
  phone?: string; whatsapp?: string; email?: string;
  address?: Address; logoUrl?: string; primaryColor?: string;
  hours?: Record<DayKey, { open: string; close: string; closed?: boolean }>;
  pickupInstructions?: string
}

export type AuthUser = { id: string; name: string; email: string }

export type KPIs = {
  revenue: number; orders: number; avgTicket: number;
  cancelRate: number; deliveryPct: number
}

export type Series = {
  revenuePerDay: { date: string; value: number }[];
  ordersPerHour: { hour: string; count: number }[];
  topProducts: { productId: string; name: string; qty: number; revenue: number }[];
}

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'NEW', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP',
  'OUT_FOR_DELIVERY', 'DELIVERED'
]

export const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'New',
  ACCEPTED: 'Accepted',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for pickup',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELED: 'Canceled',
}

export const CHANNEL_LABELS: Record<Channel, string> = {
  own_app: 'App',
  website: 'Website',
  whatsapp: 'WhatsApp',
  phone: 'Phone',
  marketplace: 'Marketplace',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'PIX',
  card_online: 'Card online',
  card_on_delivery: 'Card on delivery',
  cash: 'Cash',
  voucher: 'Voucher',
}
