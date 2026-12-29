export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      cart: {
        Row: {
          product_id: string
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          quantity?: number
          user_id: string
        }
        Update: {
          product_id?: string
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_addresses: {
        Row: {
          cep: string
          city: string
          complement: string | null
          created_at: string
          id: string
          neighborhood: string
          number: string
          order_id: string
          recipient_name: string
          state: string
          street: string
        }
        ComputedFields: never
        Insert: {
          cep: string
          city: string
          complement?: string | null
          created_at?: string
          id?: string
          neighborhood: string
          number: string
          order_id: string
          recipient_name: string
          state: string
          street: string
        }
        Update: {
          cep?: string
          city?: string
          complement?: string | null
          created_at?: string
          id?: string
          neighborhood?: string
          number?: string
          order_id?: string
          recipient_name?: string
          state?: string
          street?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_addresses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_history: {
        Row: {
          archived_at: string
          id: string
          order_number: string
          original_order_id: string
          purchased_at: string
          snapshot: NonNullable<Json>
          status: string
          status_message: string | null
          subtotal: number
          total_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          id?: string
          order_number: string
          original_order_id: string
          purchased_at: string
          snapshot: NonNullable<Json>
          status: string
          status_message?: string | null
          subtotal: number
          total_amount: number
          user_id: string
        }
        Update: {
          archived_at?: string
          id?: string
          order_number?: string
          original_order_id?: string
          purchased_at?: string
          snapshot?: NonNullable<Json>
          status?: string
          status_message?: string | null
          subtotal?: number
          total_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_code: string
          product_id: string | null
          product_image: string | null
          product_name: string
          quantity: number
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_code: string
          product_id?: string | null
          product_image?: string | null
          product_name: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_code?: string
          product_id?: string | null
          product_image?: string | null
          product_name?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          id: string
          order_number: string
          processing_reason: string | null
          status: string
          status_message: string | null
          stock_deadline_at: string | null
          subtotal: number
          total_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_number: string
          processing_reason?: string | null
          status?: string
          status_message?: string | null
          stock_deadline_at?: string | null
          subtotal: number
          total_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_number?: string
          processing_reason?: string | null
          status?: string
          status_message?: string | null
          stock_deadline_at?: string | null
          subtotal?: number
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          expires_at: string | null
          id: string
          installments: number | null
          method: string
          order_id: string
          paid_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at?: string | null
          id?: string
          installments?: number | null
          method: string
          order_id: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          installments?: number | null
          method?: string
          order_id?: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          comment: string | null
          date: string
          id: number
          name: string
          product_id: string
          rating: number
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          date?: string
          id?: number
          name: string
          product_id: string
          rating: number
          verified?: boolean
        }
        Update: {
          comment?: string | null
          date?: string
          id?: number
          name?: string
          product_id?: string
          rating?: number
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string
          code: string
          content: Json[] | null
          created_at: string | null
          department: string
          descount: string | null
          descount_pix: string | null
          id: string
          img: string[]
          main_informations: Json[] | null
          name: string
          number_rating: number
          prev_price: number | null
          price_in_card_store: number
          price_part_in_card_store: number
          price_pix: number | null
          quantity: number | null
          rating: number
          specs: Json | null
          star_1: number
          star_2: number
          star_3: number
          star_4: number
          star_5: number
          subcategory: string
          tags: string[] | null
          variations: Json[] | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          code: string
          content?: Json[] | null
          created_at?: string | null
          department: string
          descount?: string | null
          descount_pix?: string | null
          id?: string
          img: string[]
          main_informations?: Json[] | null
          name: string
          number_rating?: number
          prev_price?: number | null
          price_in_card_store: number
          price_part_in_card_store: number
          price_pix?: number | null
          quantity?: number | null
          rating?: number
          specs?: Json | null
          star_1?: number
          star_2?: number
          star_3?: number
          star_4?: number
          star_5?: number
          subcategory: string
          tags?: string[] | null
          variations?: Json[] | null
        }
        Update: {
          brand?: string
          code?: string
          content?: Json[] | null
          created_at?: string | null
          department?: string
          descount?: string | null
          descount_pix?: string | null
          id?: string
          img?: string[]
          main_informations?: Json[] | null
          name?: string
          number_rating?: number
          prev_price?: number | null
          price_in_card_store?: number
          price_part_in_card_store?: number
          price_pix?: number | null
          quantity?: number | null
          rating?: number
          specs?: Json | null
          star_1?: number
          star_2?: number
          star_3?: number
          star_4?: number
          star_5?: number
          subcategory?: string
          tags?: string[] | null
          variations?: Json[] | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string
          country: string
          created_at: string | null
          date_birth: string
          email: string
          full_name: string
          gender: string
          id: string
          ip_user: string
          loc: string
          region: string
          role: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          city: string
          country: string
          created_at?: string | null
          date_birth: string
          email: string
          full_name: string
          gender: string
          id: string
          ip_user: string
          loc: string
          region: string
          role?: string | null
          username: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string | null
          date_birth?: string
          email?: string
          full_name?: string
          gender?: string
          id?: string
          ip_user?: string
          loc?: string
          region?: string
          role?: string | null
          username?: string
        }
        Relationships: []
      }
      unverified_profiles: {
        Row: {
          city: string
          country: string
          created_at: string
          date_birth: string
          email: string
          full_name: string
          gender: string
          id: string
          ipUser: string
          loc: string
          password_hash: string
          region: string
          role: string
          username: string
          verification_code: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          city: string
          country: string
          created_at?: string
          date_birth: string
          email: string
          full_name: string
          gender: string
          id?: string
          ipUser: string
          loc: string
          password_hash: string
          region: string
          role?: string
          username: string
          verification_code: string
          verified?: boolean
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          date_birth?: string
          email?: string
          full_name?: string
          gender?: string
          id?: string
          ipUser?: string
          loc?: string
          password_hash?: string
          region?: string
          role?: string
          username?: string
          verification_code?: string
          verified?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_paid_card_pix_orders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      confirm_delivery_and_archive: {
        Args: { p_order_id: string; p_user_id: string }
        Returns: Json
      }
      create_order: {
        Args: {
          p_address: Json
          p_items: Json
          p_order_number: string
          p_payment: Json
          p_user_id: string
        }
        Returns: Json
      }
      delete_unverified_profiles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      process_boleto_lifecycle: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
