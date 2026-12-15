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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      alumni_products: {
        Row: {
          category: string
          contact_whatsapp: string | null
          created_at: string | null
          description: string | null
          download_url: string | null
          id: string
          is_free: boolean | null
          owner_id: string
          price: number | null
          product_type: string
          status: string | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          category: string
          contact_whatsapp?: string | null
          created_at?: string | null
          description?: string | null
          download_url?: string | null
          id?: string
          is_free?: boolean | null
          owner_id: string
          price?: number | null
          product_type: string
          status?: string | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          category?: string
          contact_whatsapp?: string | null
          created_at?: string | null
          description?: string | null
          download_url?: string | null
          id?: string
          is_free?: boolean | null
          owner_id?: string
          price?: number | null
          product_type?: string
          status?: string | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "alumni_products_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          content: string
          created_at: string | null
          id: string
          image_url: string | null
          title: string
          updated_at: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          title: string
          updated_at?: string | null
          visibility: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          title?: string
          updated_at?: string | null
          visibility?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author_id: string
          author_name: string | null
          category: string
          content: string
          created_at: string | null
          id: string
          image_url: string | null
          status: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name?: string | null
          category: string
          content: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string
          author_name?: string | null
          category?: string
          content?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action_type: Database["public"]["Enums"]["audit_action_type"]
          admin_id: string
          created_at: string
          details: string
          id: string
          target_module: string
        }
        ComputedFields: never
        Insert: {
          action_type: Database["public"]["Enums"]["audit_action_type"]
          admin_id: string
          created_at?: string
          details: string
          id?: string
          target_module: string
        }
        Update: {
          action_type?: Database["public"]["Enums"]["audit_action_type"]
          admin_id?: string
          created_at?: string
          details?: string
          id?: string
          target_module?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      external_donors: {
        Row: {
          address: string | null
          created_at: string | null
          full_name: string
          id: string
          is_active: boolean | null
          monthly_donation_target: number | null
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string | null
          full_name: string
          id?: string
          is_active?: boolean | null
          monthly_donation_target?: number | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          full_name?: string
          id?: string
          is_active?: boolean | null
          monthly_donation_target?: number | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      financial_records: {
        Row: {
          amount: number
          created_at: string | null
          date: string
          description: string
          id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          date?: string
          description: string
          id?: string
          type: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          date?: string
          description?: string
          id?: string
          type?: string
        }
        Relationships: []
      }
      gallery: {
        Row: {
          caption: string | null
          created_at: string | null
          event_date: string | null
          id: string
          image_url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string | null
          event_date?: string | null
          id?: string
          image_url: string
        }
        Update: {
          caption?: string | null
          created_at?: string | null
          event_date?: string | null
          id?: string
          image_url?: string
        }
        Relationships: []
      }
      hero_settings: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          category: Database["public"]["Enums"]["page_category"]
          content: string
          created_at: string
          id: string
          is_published: boolean
          slug: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["page_category"]
          content: string
          created_at?: string
          id?: string
          is_published?: boolean
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["page_category"]
          content?: string
          created_at?: string
          id?: string
          is_published?: boolean
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      product_images: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          image_url: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          product_id: string
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "alumni_products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          is_verified: boolean | null
          job: string | null
          monthly_donation_target: number | null
          phone: string | null
          social_media: Json | null
          tahun_keluar: number | null
          tahun_masuk: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          is_verified?: boolean | null
          job?: string | null
          monthly_donation_target?: number | null
          phone?: string | null
          social_media?: Json | null
          tahun_keluar?: number | null
          tahun_masuk?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          is_verified?: boolean | null
          job?: string | null
          monthly_donation_target?: number | null
          phone?: string | null
          social_media?: Json | null
          tahun_keluar?: number | null
          tahun_masuk?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          alumni_id: string | null
          created_at: string
          donation_period: string | null
          external_donor_id: string | null
          fund_type: string
          id: string
          kategori: string
          keterangan: string
          nominal: number
          tanggal_transaksi: string
          tipe: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alumni_id?: string | null
          created_at?: string
          donation_period?: string | null
          external_donor_id?: string | null
          fund_type?: string
          id?: string
          kategori: string
          keterangan: string
          nominal: number
          tanggal_transaksi: string
          tipe: string
          updated_at?: string | null
        }
        Update: {
          alumni_id?: string | null
          created_at?: string
          donation_period?: string | null
          external_donor_id?: string | null
          fund_type?: string
          id?: string
          kategori?: string
          keterangan?: string
          nominal?: number
          tanggal_transaksi?: string
          tipe?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_alumni_id_fkey"
            columns: ["alumni_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_external_donor_id_fkey"
            columns: ["external_donor_id"]
            isOneToOne: false
            referencedRelation: "external_donors"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          title: string
          video_id: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          title: string
          video_id: string
          youtube_url: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          title?: string
          video_id?: string
          youtube_url?: string
        }
        Relationships: []
      }
      html_pages: {
        Row: {
          created_at: string
          html_content: string
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          user_id: string
          view_count: number
        }
        Insert: {
          created_at?: string
          html_content?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          title?: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          html_content?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      downloads: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          download_count: number
          file_size: string | null
          file_url: string
          id: string
          is_published: boolean
          period_year: string | null
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          download_count?: number
          file_size?: string | null
          file_url: string
          id?: string
          is_published?: boolean
          period_year?: string | null
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          download_count?: number
          file_size?: string | null
          file_url?: string
          id?: string
          is_published?: boolean
          period_year?: string | null
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_fund_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          fund_type: string
          total_income: number
          total_expense: number
          balance: number
        }[]
      }
      get_verified_alumni_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      increment_download_count: {
        Args: { p_download_id: string }
        Returns: undefined
      }
      increment_html_page_views: {
        Args: { p_page_id: string }
        Returns: undefined
      }
      get_organization_balance: {
        Args: Record<PropertyKey, never>
        Returns: {
          general_balance: number
          haul_balance: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_verified_user: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "alumni" | "bendahara"
      audit_action_type: "CREATE" | "UPDATE" | "DELETE" | "LOGIN"
      page_category: "about" | "services" | "programs"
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
    Enums: {
      app_role: ["admin", "alumni", "bendahara"],
      audit_action_type: ["CREATE", "UPDATE", "DELETE", "LOGIN"],
      page_category: ["about", "services", "programs"],
    },
  },
} as const
