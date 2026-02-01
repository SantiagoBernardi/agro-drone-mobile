export type Job = {
  id: string
  field_id: string
  client_id: string
  service_id?: string
  title?: string
  status: string
  hectares_done: number | null
  invoiced: boolean
  invoiced_date?: string | null
  invoice_url?: string | null
  notes?: string | null
  created_at: string
  done_date?: string | null
  last_run_date?: string | null
  paid_date?: string | null
}

export type Payment = {
  id: string
  job_id: string
  paid_date: string
  receipt_url?: string
}

export type JobRun = {
  id: string
  job_id: string
  date: string
  hectares_done: number
  weather_summary?: string
  notes?: string
}

export type JobRunPilot = {
  run_id: string
  job_id: string
  pilot_id: string
  is_primary?: boolean
  role?: string
}

export type JobRunProduct = {
  run_id: string
  job_id: string
  product_id: string
  dose_per_ha: number
  quantity_total: number
  unit: string
  mix_volume?: number
  notes?: string
}

export type Client = {
  id: string
  name: string
  phone?: string
  email?: string
  tax_id?: string
  address?: string
  notes?: string
}

export type Field = {
  id: string
  name: string
  client_id: string
  location?: string
  area_ha?: number
  gps_lat?: number
  gps_lng?: number
  notes?: string
}

export type Service = {
  id: string
  name: string
}

export type Pilot = {
  id: string
  name: string
  phone?: string
  license?: string
  notes?: string
}

export type Product = {
  id: string
  name: string
  unit: string
  type?: string
  default_dose_per_ha?: number
  supplier?: string
  notes?: string
}

export type Summary = {
  totals: {
    planned: number
    in_progress: number
    done: number
  }
}

export type ApiState = {
  jobs: Job[]
  clients: Client[]
  fields: Field[]
  services: Service[]
  pilots: Pilot[]
  products: Product[]
  summary: Summary | null
}

export type JobFormState = {
  client_id: string
  field_id: string
  service_id: string
  title: string
}

export type JobEditFormState = {
  title: string
  status: string
  hectares_done: string
  notes: string
}

export type ReturnState = {
  returnTo?: string
  selectClientId?: string
  selectFieldId?: string
  selectServiceId?: string
  selectPilotId?: string
  selectProductId?: string
  selectRunId?: string
  editClientId?: string
  editFieldId?: string
  editServiceId?: string
  draftJobForm?: JobFormState
}
