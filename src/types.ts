export interface User {
  id: string;
  name: string;
  email: string;
  type: 'customer' | 'executor';
  avatar?: string;
  rating?: number;
  city?: string;
  materials?: string[];
  printers?: string[];
  completedOrders?: number;
}

export interface Order {
  id: string;
  title: string;
  description: string;
  material: string;
  color: string;
  quantity: number;
  city: string;
  budget: number;
  deadline: string;
  delivery: 'delivery' | 'pickup' | 'both';
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  customerId: string;
  customerName: string;
  createdAt: string;
  files?: string[];
  selectedExecutorId?: string;
}

export interface Proposal {
  id: string;
  orderId: string;
  executorId: string;
  executorName: string;
  executorRating: number;
  executorCity: string;
  price: number;
  days: number;
  comment: string;
  createdAt: string;
}
