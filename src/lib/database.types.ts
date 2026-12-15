export type FoodRow = {
  id: string
  name: string
  category: 'Fruits'
  fodmap: number
  digestive_load: number
  health_impact: number
  safe_limit: string
  notes: string
  created_by: string | null
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      foods: {
        Row: FoodRow
        Insert: {
          id?: string
          name: string
          category?: 'Fruits'
          fodmap: number
          digestive_load: number
          health_impact: number
          safe_limit: string
          notes?: string
          created_by: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: 'Fruits'
          fodmap?: number
          digestive_load?: number
          health_impact?: number
          safe_limit?: string
          notes?: string
          created_by?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }

    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type FoodInsert = Database['public']['Tables']['foods']['Insert']
