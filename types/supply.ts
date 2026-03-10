export interface Supplier {
  id: string;
  workspace_id: string;
  supplier_name: string;
  supplier_country: string | null;
  origin_port: string | null;
  destination_port: string | null;
  lead_time_days: number | null;
  alternate_supplier_exists: boolean | null;
  annual_spend: number | null;
  monthly_order_volume: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  workspace_id: string;
  product_name: string;
  sku: string | null;
  category: string | null;
  criticality_level: string | null;
  annual_spend: number | null;
  supplier_id: string | null;
  created_at: string;
  updated_at: string;
}

