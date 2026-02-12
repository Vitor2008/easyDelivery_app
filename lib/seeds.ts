import type {
  Category, Product, Order, Courier, Company, Settings,
  OrderStatus, Channel, PaymentMethod, PaymentStatus, OrderType,
} from './types'

const BRL = 'BRL' as const
const m = (amount: number) => ({ amount, currency: BRL })

export const seedCategories: Category[] = [
  { id: 'cat-1', name: 'Burgers', position: 0, active: true },
  { id: 'cat-2', name: 'Sides', position: 1, active: true },
  { id: 'cat-3', name: 'Drinks', position: 2, active: true },
  { id: 'cat-4', name: 'Desserts', position: 3, active: true },
]

export const seedProducts: Product[] = [
  { id: 'p-1', name: 'Classic Burger', categoryId: 'cat-1', price: m(2990), sku: 'BRG-001', description: 'Beef patty, lettuce, tomato, house sauce', active: true, tags: ['popular'] },
  { id: 'p-2', name: 'Cheese Burger', categoryId: 'cat-1', price: m(3490), sku: 'BRG-002', description: 'Double cheese, pickles, mustard', active: true, tags: ['popular'] },
  { id: 'p-3', name: 'Bacon Burger', categoryId: 'cat-1', price: m(3990), sku: 'BRG-003', description: 'Crispy bacon, cheddar, BBQ sauce', active: true, options: [{ id: 'opt-1', name: 'Extra bacon', priceDelta: m(500) }] },
  { id: 'p-4', name: 'Veggie Burger', categoryId: 'cat-1', price: m(2790), sku: 'BRG-004', description: 'Plant-based patty with greens', active: true, tags: ['vegan'] },
  { id: 'p-5', name: 'French Fries', categoryId: 'cat-2', price: m(1290), sku: 'SDE-001', description: 'Crispy golden fries', active: true },
  { id: 'p-6', name: 'Onion Rings', categoryId: 'cat-2', price: m(1490), sku: 'SDE-002', description: 'Beer-battered onion rings', active: true },
  { id: 'p-7', name: 'Sweet Potato Fries', categoryId: 'cat-2', price: m(1590), sku: 'SDE-003', description: 'Seasoned sweet potato fries', active: true },
  { id: 'p-8', name: 'Coleslaw', categoryId: 'cat-2', price: m(890), sku: 'SDE-004', description: 'Fresh cabbage and carrot slaw', active: true },
  { id: 'p-9', name: 'Coca-Cola 350ml', categoryId: 'cat-3', price: m(690), sku: 'DRK-001', active: true },
  { id: 'p-10', name: 'Fresh Orange Juice', categoryId: 'cat-3', price: m(990), sku: 'DRK-002', active: true },
  { id: 'p-11', name: 'Water 500ml', categoryId: 'cat-3', price: m(490), sku: 'DRK-003', active: true },
  { id: 'p-12', name: 'Craft IPA 473ml', categoryId: 'cat-3', price: m(1890), sku: 'DRK-004', active: true, tags: ['alcohol'] },
  { id: 'p-13', name: 'Brownie', categoryId: 'cat-4', price: m(1290), sku: 'DST-001', description: 'Chocolate brownie with walnuts', active: true },
  { id: 'p-14', name: 'Ice Cream Cup', categoryId: 'cat-4', price: m(1490), sku: 'DST-002', description: 'Vanilla, chocolate or strawberry', active: true, options: [{ id: 'opt-2', name: 'Chocolate syrup', priceDelta: m(300) }] },
  { id: 'p-15', name: 'Churros (3 pcs)', categoryId: 'cat-4', price: m(1190), sku: 'DST-003', description: 'Cinnamon sugar churros with dulce de leche', active: true },
]

const channels: Channel[] = ['own_app', 'website', 'whatsapp', 'phone', 'marketplace']
const payMethods: PaymentMethod[] = ['pix', 'card_online', 'cash', 'card_on_delivery']
const payStatuses: PaymentStatus[] = ['captured', 'pending', 'authorized']
const types: OrderType[] = ['delivery', 'pickup']
const statuses: OrderStatus[] = ['NEW', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELED']
const customerNames = ['Ana Silva', 'Carlos Santos', 'Maria Oliveira', 'Pedro Costa', 'Julia Ferreira', 'Lucas Almeida', 'Beatriz Lima', 'Rafael Souza', 'Camila Rocha', 'Gustavo Pereira', 'Larissa Ribeiro', 'Thiago Martins', 'Fernanda Correia', 'Bruno Carvalho', 'Isabela Nascimento', 'Diego Mendes']

function makeOrder(i: number): Order {
  const status = statuses[i % statuses.length]
  const type = types[i % 2]
  const channel = channels[i % channels.length]
  const pm = payMethods[i % payMethods.length]
  const ps = status === 'DELIVERED' ? 'captured' as const : payStatuses[i % payStatuses.length]
  const now = new Date()
  const created = new Date(now.getTime() - (16 - i) * 15 * 60000)
  const items = [
    { productId: seedProducts[i % seedProducts.length].id, name: seedProducts[i % seedProducts.length].name, quantity: 1 + (i % 3), unitPrice: seedProducts[i % seedProducts.length].price, lineTotal: m(seedProducts[i % seedProducts.length].price.amount * (1 + (i % 3))) },
    ...(i % 3 === 0 ? [{ productId: 'p-5', name: 'French Fries', quantity: 1, unitPrice: m(1290), lineTotal: m(1290) }] : []),
  ]
  const subtotal = items.reduce((s, it) => s + it.lineTotal.amount, 0)
  const fee = type === 'delivery' ? m(590 + (i % 3) * 100) : undefined
  const total = subtotal + (fee?.amount ?? 0)

  const timeline = [
    { id: `tl-${i}-1`, type: 'created', at: created.toISOString(), message: 'Order created' },
  ]
  if (['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
    timeline.push({ id: `tl-${i}-2`, type: 'accepted', at: new Date(created.getTime() + 60000).toISOString(), message: 'Order accepted' })
  }
  if (['PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
    timeline.push({ id: `tl-${i}-3`, type: 'preparing', at: new Date(created.getTime() + 120000).toISOString(), message: 'Preparation started' })
  }
  if (['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
    timeline.push({ id: `tl-${i}-4`, type: 'ready', at: new Date(created.getTime() + 600000).toISOString(), message: 'Ready for pickup' })
  }
  if (['OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)) {
    timeline.push({ id: `tl-${i}-5`, type: 'dispatched', at: new Date(created.getTime() + 660000).toISOString(), message: 'Out for delivery' })
  }
  if (status === 'DELIVERED') {
    timeline.push({ id: `tl-${i}-6`, type: 'delivered', at: new Date(created.getTime() + 1800000).toISOString(), message: 'Order delivered' })
  }
  if (status === 'CANCELED') {
    timeline.push({ id: `tl-${i}-c`, type: 'canceled', at: new Date(created.getTime() + 180000).toISOString(), message: 'Canceled by customer' })
  }

  return {
    id: `ord-${String(i + 1).padStart(3, '0')}`,
    code: `#${String(1000 + i)}`,
    channel,
    type,
    status,
    items,
    customer: {
      id: `cust-${i}`,
      name: customerNames[i],
      phone: `+55 11 9${String(8000 + i * 111).slice(0, 4)}-${String(1000 + i * 37).slice(0, 4)}`,
      email: `${customerNames[i].toLowerCase().replace(' ', '.')}@email.com`,
      address: type === 'delivery' ? { line1: `Rua das Flores, ${100 + i * 10}`, district: 'Centro', city: 'Sao Paulo', state: 'SP', postalCode: `0100${i}-000` } : undefined,
    },
    courierId: type === 'delivery' && ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(status) ? `cour-${(i % 3) + 1}` : undefined,
    amounts: { subtotal: m(subtotal), deliveryFee: fee, total: m(total), currency: BRL },
    paymentMethod: pm,
    paymentStatus: ps,
    createdAtUTC: created.toISOString(),
    acceptedAtUTC: status !== 'NEW' && status !== 'CANCELED' ? new Date(created.getTime() + 60000).toISOString() : undefined,
    updatedAtUTC: new Date(created.getTime() + (i + 1) * 60000).toISOString(),
    timeline,
    sla: { prepTargetMin: 15, deliveryTargetMin: type === 'delivery' ? 30 : undefined, warnThresholdPct: 80 },
    rawProviderJSON: JSON.stringify({ provider: 'mock', orderId: `ord-${i + 1}` }),
  }
}

export const seedOrders: Order[] = Array.from({ length: 16 }, (_, i) => makeOrder(i))

export const seedCouriers: Record<string, Courier> = {
  'cour-1': { id: 'cour-1', name: 'Ricardo Moto', vehicle: 'motorcycle', phone: '+55 11 98001-1111', rating: 4.8, active: true },
  'cour-2': { id: 'cour-2', name: 'Felipe Bike', vehicle: 'bike', phone: '+55 11 98002-2222', rating: 4.5, active: true },
  'cour-3': { id: 'cour-3', name: 'Andre Car', vehicle: 'car', phone: '+55 11 98003-3333', rating: 4.9, active: true },
}

export const seedCompany: Company = {
  name: 'Burger House',
  legalName: 'Burger House Ltda',
  document: '12.345.678/0001-90',
  phone: '+55 11 3000-1000',
  whatsapp: '+55 11 99000-1000',
  email: 'contato@burgerhouse.com.br',
  address: { line1: 'Av. Paulista', number: '1000', district: 'Bela Vista', city: 'Sao Paulo', state: 'SP', postalCode: '01310-100' },
  logoUrl: '',
  primaryColor: '#171717',
  hours: {
    mon: { open: '11:00', close: '23:00' },
    tue: { open: '11:00', close: '23:00' },
    wed: { open: '11:00', close: '23:00' },
    thu: { open: '11:00', close: '23:00' },
    fri: { open: '11:00', close: '00:00' },
    sat: { open: '11:00', close: '00:00' },
    sun: { open: '12:00', close: '22:00' },
  },
  pickupInstructions: 'Enter through the main door, counter on the right.',
}

export const seedSettings: Settings = {
  typesEnabled: { delivery: true, pickup: true },
  fees: { mode: 'fixed', fixed: m(590), minOrder: m(2000), freeAbove: m(8000) },
  payments: { pix: true, pixKey: 'contato@burgerhouse.com.br', card_online: true, cash: true, card_on_delivery: true, voucher: false },
  behavior: { autoAccept: false, soundOnNewOrder: true, requirePhone: true },
  notifications: { alertEmail: 'ops@burgerhouse.com.br', webhookUrl: '' },
}
