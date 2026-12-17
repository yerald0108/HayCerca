// Generado con la herramienta de tipos de Supabase. No editar a mano: se regenera
// después de cada migración (ver docs/modelo-de-datos.md).
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      business_products: {
        Row: {
          business_id: string;
          confirmed_at: string | null;
          product_id: string;
          status: Database['public']['Enums']['stock_status'];
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          confirmed_at?: string | null;
          product_id: string;
          status?: Database['public']['Enums']['stock_status'];
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          business_id?: string;
          confirmed_at?: string | null;
          product_id?: string;
          status?: Database['public']['Enums']['stock_status'];
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'business_products_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_products_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      businesses: {
        Row: {
          address: string | null;
          category_id: string;
          created_at: string;
          id: string;
          last_stock_update_at: string | null;
          latitude: number;
          longitude: number;
          name: string;
          phone: string | null;
          updated_at: string;
          verification: Database['public']['Enums']['verification_status'];
          whatsapp: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          category_id: string;
          created_at?: string;
          id?: string;
          last_stock_update_at?: string | null;
          latitude: number;
          longitude: number;
          name: string;
          phone?: string | null;
          updated_at?: string;
          verification?: Database['public']['Enums']['verification_status'];
          whatsapp?: string | null;
        };
        Update: {
          address?: string | null;
          category_id?: string;
          created_at?: string;
          id?: string;
          last_stock_update_at?: string | null;
          latitude?: number;
          longitude?: number;
          name?: string;
          phone?: string | null;
          updated_at?: string;
          verification?: Database['public']['Enums']['verification_status'];
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'businesses_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      categories: {
        Row: {
          active: boolean;
          created_at: string;
          id: string;
          kind: Database['public']['Enums']['category_kind'];
          name: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          id?: string;
          kind: Database['public']['Enums']['category_kind'];
          name: string;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          id?: string;
          kind?: Database['public']['Enums']['category_kind'];
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      owner_profiles: {
        Row: {
          active: boolean;
          business_id: string;
          created_at: string;
          role: Database['public']['Enums']['owner_role'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          business_id: string;
          created_at?: string;
          role?: Database['public']['Enums']['owner_role'];
          user_id: string;
        };
        Update: {
          active?: boolean;
          business_id?: string;
          created_at?: string;
          role?: Database['public']['Enums']['owner_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'owner_profiles_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          active: boolean;
          category_id: string;
          created_at: string;
          id: string;
          name: string;
          presentation: string | null;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          category_id: string;
          created_at?: string;
          id?: string;
          name: string;
          presentation?: string | null;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          category_id?: string;
          created_at?: string;
          id?: string;
          name?: string;
          presentation?: string | null;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      stock_changes: {
        Row: {
          business_id: string;
          device_changed_at: string;
          effective_changed_at: string;
          id: number;
          new_status: Database['public']['Enums']['stock_status'];
          old_status: Database['public']['Enums']['stock_status'] | null;
          op_id: string;
          outcome: string;
          product_id: string;
          received_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          device_changed_at: string;
          effective_changed_at: string;
          id?: never;
          new_status: Database['public']['Enums']['stock_status'];
          old_status?: Database['public']['Enums']['stock_status'] | null;
          op_id: string;
          outcome: string;
          product_id: string;
          received_at?: string;
          user_id?: string | null;
        };
        Update: {
          business_id?: string;
          device_changed_at?: string;
          effective_changed_at?: string;
          id?: never;
          new_status?: Database['public']['Enums']['stock_status'];
          old_status?: Database['public']['Enums']['stock_status'] | null;
          op_id?: string;
          outcome?: string;
          product_id?: string;
          received_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'stock_changes_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_changes_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      business_stock: {
        Row: {
          business_id: string | null;
          confirmed_at: string | null;
          product_id: string | null;
          status: Database['public']['Enums']['stock_status'] | null;
        };
        ComputedFields: never;
        Insert: {
          business_id?: string | null;
          confirmed_at?: string | null;
          product_id?: string | null;
          status?: never;
        };
        Update: {
          business_id?: string | null;
          confirmed_at?: string | null;
          product_id?: string | null;
          status?: never;
        };
        Relationships: [
          {
            foreignKeyName: 'business_products_business_id_fkey';
            columns: ['business_id'];
            isOneToOne: false;
            referencedRelation: 'businesses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_products_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      apply_stock_changes: { Args: { p_changes: Json }; Returns: Json };
      effective_stock_status: {
        Args: {
          confirmed_at: string;
          status: Database['public']['Enums']['stock_status'];
        };
        Returns: Database['public']['Enums']['stock_status'];
      };
      stock_ttl: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: {
      category_kind: 'negocio' | 'producto';
      owner_role: 'dueno' | 'empleado';
      stock_status: 'disponible' | 'agotado' | 'sin_confirmar';
      verification_status: 'pendiente' | 'verificado' | 'suspendido';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      category_kind: ['negocio', 'producto'],
      owner_role: ['dueno', 'empleado'],
      stock_status: ['disponible', 'agotado', 'sin_confirmar'],
      verification_status: ['pendiente', 'verificado', 'suspendido'],
    },
  },
} as const;
