export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: {
          id: string
          email: string
          full_name: string
          user_type: 'customer' | 'executor' | 'admin' | 'both' | 'designer'
          active_role?: 'customer' | 'executor' | 'designer' | null
          available_roles?: ('customer' | 'executor' | 'designer')[]
          city?: string | null
          phone?: string | null
          bio?: string | null
          telegram?: string | null
          avatar_url?: string | null
          materials?: string[] | null
          printers?: string[] | null
          printer_models?: string[] | null
          printer_count?: number | null
          max_print_size?: string | null
          supported_materials?: string[] | null
          price_per_gram?: number | null
          early_access?: boolean
          phone_login?: string | null
          has_set_password?: boolean
          designer_bio?: string | null
          specialization?: string[] | null
          software_tools?: string[] | null
          experience_years?: number | null
          designer_price?: number | null
          portfolio_images?: string[] | null
        }
        Update: {
          email?: string
          full_name?: string
          user_type?: 'customer' | 'executor' | 'admin' | 'both' | 'designer'
          active_role?: 'customer' | 'executor' | 'designer' | null
          available_roles?: ('customer' | 'executor' | 'designer')[]
          city?: string | null
          phone?: string | null
          bio?: string | null
          telegram?: string | null
          avatar_url?: string | null
          materials?: string[] | null
          printers?: string[] | null
          printer_models?: string[] | null
          printer_count?: number | null
          max_print_size?: string | null
          supported_materials?: string[] | null
          executor_level?: string
          commission_rate?: number
          price_per_gram?: number | null
          early_access?: boolean
          phone_login?: string | null
          has_set_password?: boolean
          designer_bio?: string | null
          specialization?: string[] | null
          software_tools?: string[] | null
          experience_years?: number | null
          designer_price?: number | null
          portfolio_images?: string[] | null
          rating?: number
          completed_orders_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: Order
        Insert: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'status' | 'selected_executor_id'>
        Update: Partial<Omit<Order, 'id' | 'created_at' | 'customer_id'>>
        Relationships: []
      }
      proposals: {
        Row: Proposal
        Insert: Omit<Proposal, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Proposal, 'id' | 'created_at' | 'order_id' | 'executor_id'>>
        Relationships: []
      }
      reviews: {
        Row: Review
        Insert: Omit<Review, 'id' | 'created_at'>
        Update: Partial<Omit<Review, 'id' | 'created_at' | 'order_id' | 'customer_id' | 'executor_id'>>
        Relationships: []
      }
      conversations: {
        Row: Conversation
        Insert: Omit<Conversation, 'id' | 'created_at' | 'last_message_at'>
        Update: Partial<Omit<Conversation, 'id' | 'created_at'>>
        Relationships: []
      }
      messages: {
        Row: Message
        Insert: Omit<Message, 'id' | 'created_at' | 'is_read'>
        Update: Partial<Omit<Message, 'id' | 'created_at' | 'sender_id'>>
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_type: 'customer' | 'executor' | 'admin' | 'both' | 'designer'
      order_status: 'open' | 'in_progress' | 'completed' | 'cancelled'
      delivery_type: 'delivery' | 'pickup' | 'both'
    }
  }
}

export interface Profile {
  id: string
  email: string
  full_name: string
  user_type: 'customer' | 'executor' | 'admin' | 'both' | 'designer'
  active_role: 'customer' | 'executor' | 'designer' | null
  available_roles?: ('customer' | 'executor' | 'designer')[];
  city: string | null
  phone: string | null
  bio: string | null
  telegram: string | null
  avatar_url: string | null
  rating: number
  completed_orders_count: number
  materials: string[] | null
  printers: string[] | null
  printer_models: string[] | null
  printer_count: number | null
  max_print_size: string | null
  supported_materials: string[] | null
  executor_level: string
  commission_rate: number
  price_per_gram: number | null
  early_access: boolean
  phone_login: string | null
  has_set_password: boolean
  designer_bio: string | null
  specialization: string[] | null
  software_tools: string[] | null
  experience_years: number | null
  designer_price: number | null
  portfolio_images: string[] | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  customer_id: string
  title: string
  description: string
  material: string
  color: string
  quantity: number
  city: string
  budget: number
  deadline: string
  delivery_type: 'delivery' | 'pickup' | 'both'
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  selected_executor_id: string | null
  files: string[] | null
  boosted_at: string | null
  views_count: number
  created_at: string
  updated_at: string
}

export interface Proposal {
  id: string
  order_id: string
  executor_id: string
  price: number
  delivery_days: number
  comment: string
  created_at: string
  updated_at: string
}

export interface Review {
  id: string
  order_id: string
  customer_id: string
  executor_id: string
  rating: number
  comment: string | null
  created_at: string
}

export interface Conversation {
  id: string
  participant_1_id: string
  participant_2_id: string
  last_message_at: string
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string | null
  order_id: string | null
  sender_id: string
  text: string
  is_read: boolean
  created_at: string
}
