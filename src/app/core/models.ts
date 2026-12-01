export type Role = 'CLIENTE' | 'OPERADOR' | 'ADMINISTRADOR';

export type OrderStatus =
  'CREADO' | 'ACEPTADO' | 'EN_PREPARACION' | 'DESPACHADO' | 'ENTREGADO' | 'CANCELADO';

export const ORDER_STATUSES: OrderStatus[] = [
  'CREADO',
  'ACEPTADO',
  'EN_PREPARACION',
  'DESPACHADO',
  'ENTREGADO',
  'CANCELADO',
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  CREADO: 'Creado',
  ACEPTADO: 'Aceptado',
  EN_PREPARACION: 'En preparación',
  DESPACHADO: 'Despachado',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

export interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface ProductInput {
  sku: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  status: OrderStatus;
  allowedNextStatuses: OrderStatus[];
  total: number;
  notes?: string;
  lastChangedBy?: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface NewOrder {
  notes?: string;
  items: { productId: number; quantity: number }[];
}

export interface OrdersSummary {
  totalOrders: number;
  byStatus: Record<OrderStatus, number>;
  totalAmount: number;
}

export interface CatalogSummary {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  lowStockThreshold: number;
}

export interface Dashboard {
  role: Role | 'SIN_ROL';
  user: string;
  orders: OrdersSummary;
  catalog?: CatalogSummary;
}

/** Claims del access token emitido por Amazon Cognito (el que se envía a la API). */
export interface AccessTokenClaims {
  sub: string;
  iss: string;
  client_id: string;
  token_use: 'access';
  scope: string;
  exp: number;
  iat: number;
  username?: string;
  'cognito:groups'?: string[];
  [claim: string]: unknown;
}

/** Claims del ID token (identidad del usuario, solo para mostrar en la interfaz). */
export interface IdTokenClaims {
  sub: string;
  email?: string;
  name?: string;
  email_verified?: boolean;
  'cognito:groups'?: string[];
  [claim: string]: unknown;
}

// ---- Streaming (Kafka): reportería en tiempo real y auditoría ----

export interface StreamMetrics {
  generatedAt: string;
  orders: {
    total: number;
    byStatus: Record<OrderStatus, number>;
    revenue: number;
    pendingAmount: number;
    averageTicket: number;
    cancellationRate: number;
    createdLastHour: number;
  };
  topProducts: { productId: number; productName: string; units: number; revenue: number }[];
  inventory: {
    products: number;
    activeProducts: number;
    totalUnits: number;
    lowStock: { productId: number; sku: string; name: string; stock: number; threshold: number }[];
  };
  stream: {
    eventsLastMinute: number;
    eventsLast5Minutes: number;
    avgLatencyMs: number | null;
    lastEventAt: string | null;
    perMinute: { minute: string; orders: number; inventory: number }[];
    recent: {
      topic: string;
      partition: number;
      offset: number;
      key: string;
      eventType: string;
      occurredAt: string;
      latencyMs: number | null;
    }[];
  };
}

export interface AuditEntry {
  id: number;
  eventId: string;
  entity: 'PEDIDO' | 'PRODUCTO';
  entityId: string;
  eventType: string;
  actor: string | null;
  outcome: 'OK' | 'RECHAZADO';
  summary: string;
  topic: string;
  partition: number;
  offset: number;
  occurredAt: string | null;
  recordedAt: string;
  payload: string | null;
}

export interface AuditSummary {
  since: string;
  total: number;
  rejected: number;
  byEventType: Record<string, number>;
  byActor: Record<string, number>;
}
