
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "dewormings": {
                  Row: {
                    "applied_on": string,"created_at": string,"created_by": string,"id": string,"kind": Database["public"]['Enums']["deworming_kind"],"next_due_on": string | null,"notes": string | null,"pet_id": string,"product": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "applied_on": string,"created_at"?: string,"created_by"?: string,"id"?: string,"kind": Database["public"]['Enums']["deworming_kind"],"next_due_on"?: string | null,"notes"?: string | null,"pet_id": string,"product": string,"updated_at"?: string
                  }
                  Update: {
                    "applied_on"?: string,"created_at"?: string,"created_by"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["deworming_kind"],"next_due_on"?: string | null,"notes"?: string | null,"pet_id"?: string,"product"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dewormings_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dewormings_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"diets": {
                  Row: {
                    "amount_unit": string | null,"brand": string | null,"created_at": string,"created_by": string,"daily_amount": number | null,"ended_on": string | null,"food_name": string,"food_type": Database["public"]['Enums']["food_type"],"id": string,"meals_per_day": number | null,"notes": string | null,"package_size": number | null,"package_unit": string | null,"pet_id": string,"started_on": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_unit"?: string | null,"brand"?: string | null,"created_at"?: string,"created_by"?: string,"daily_amount"?: number | null,"ended_on"?: string | null,"food_name": string,"food_type": Database["public"]['Enums']["food_type"],"id"?: string,"meals_per_day"?: number | null,"notes"?: string | null,"package_size"?: number | null,"package_unit"?: string | null,"pet_id": string,"started_on": string,"updated_at"?: string
                  }
                  Update: {
                    "amount_unit"?: string | null,"brand"?: string | null,"created_at"?: string,"created_by"?: string,"daily_amount"?: number | null,"ended_on"?: string | null,"food_name"?: string,"food_type"?: Database["public"]['Enums']["food_type"],"id"?: string,"meals_per_day"?: number | null,"notes"?: string | null,"package_size"?: number | null,"package_unit"?: string | null,"pet_id"?: string,"started_on"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "diets_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "diets_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"documents": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"kind": Database["public"]['Enums']["document_kind"],"mime_type": string,"pet_id": string,"size_bytes": number,"storage_path": string,"taken_on": string | null,"title": string | null,"updated_at": string,"uploaded_by": string,"vaccination_id": string | null,"vet_visit_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"kind": Database["public"]['Enums']["document_kind"],"mime_type": string,"pet_id": string,"size_bytes": number,"storage_path": string,"taken_on"?: string | null,"title"?: string | null,"updated_at"?: string,"uploaded_by"?: string,"vaccination_id"?: string | null,"vet_visit_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["document_kind"],"mime_type"?: string,"pet_id"?: string,"size_bytes"?: number,"storage_path"?: string,"taken_on"?: string | null,"title"?: string | null,"updated_at"?: string,"uploaded_by"?: string,"vaccination_id"?: string | null,"vet_visit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "documents_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_vaccination_id_fkey"
      columns: ["vaccination_id"]
isOneToOne: false
      referencedRelation: "vaccinations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_vet_visit_id_fkey"
      columns: ["vet_visit_id"]
isOneToOne: false
      referencedRelation: "vet_visits"
      referencedColumns: ["id"]
    }
                  ]
                },"household_invites": {
                  Row: {
                    "code": string,"created_at": string,"created_by": string,"expires_at": string,"household_id": string,"id": string,"max_uses": number,"revoked_at": string | null,"role": Database["public"]['Enums']["household_role"],"uses": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code"?: string,"created_at"?: string,"created_by"?: string,"expires_at"?: string,"household_id": string,"id"?: string,"max_uses"?: number,"revoked_at"?: string | null,"role"?: Database["public"]['Enums']["household_role"],"uses"?: number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"created_by"?: string,"expires_at"?: string,"household_id"?: string,"id"?: string,"max_uses"?: number,"revoked_at"?: string | null,"role"?: Database["public"]['Enums']["household_role"],"uses"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "household_invites_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "household_invites_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"household_members": {
                  Row: {
                    "household_id": string,"joined_at": string,"notifications_enabled": boolean,"role": Database["public"]['Enums']["household_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "household_id": string,"joined_at"?: string,"notifications_enabled"?: boolean,"role"?: Database["public"]['Enums']["household_role"],"user_id": string
                  }
                  Update: {
                    "household_id"?: string,"joined_at"?: string,"notifications_enabled"?: boolean,"role"?: Database["public"]['Enums']["household_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "household_members_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "household_members_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"households": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"name": string,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"name": string,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"name"?: string,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "households_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"medication_logs": {
                  Row: {
                    "created_at": string,"created_by": string,"given_at": string,"given_by": string,"id": string,"medication_id": string,"notes": string | null,"pet_id": string,"reminder_id": string | null,"status": Database["public"]['Enums']["med_log_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"given_at"?: string,"given_by"?: string,"id"?: string,"medication_id": string,"notes"?: string | null,"pet_id": string,"reminder_id"?: string | null,"status": Database["public"]['Enums']["med_log_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"given_at"?: string,"given_by"?: string,"id"?: string,"medication_id"?: string,"notes"?: string | null,"pet_id"?: string,"reminder_id"?: string | null,"status"?: Database["public"]['Enums']["med_log_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "medication_logs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medication_logs_given_by_fkey"
      columns: ["given_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medication_logs_medication_id_fkey"
      columns: ["medication_id"]
isOneToOne: false
      referencedRelation: "medications"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medication_logs_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medication_logs_reminder_id_fkey"
      columns: ["reminder_id"]
isOneToOne: false
      referencedRelation: "reminders"
      referencedColumns: ["id"]
    }
                  ]
                },"medications": {
                  Row: {
                    "active": boolean,"created_at": string,"created_by": string,"dose_amount": number | null,"dose_unit": string | null,"ends_at": string | null,"id": string,"instructions": string | null,"interval_hours": number | null,"name": string,"pet_id": string,"prescribed_by": string | null,"route": string | null,"schedule_type": Database["public"]['Enums']["med_schedule"],"starts_at": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string,"dose_amount"?: number | null,"dose_unit"?: string | null,"ends_at"?: string | null,"id"?: string,"instructions"?: string | null,"interval_hours"?: number | null,"name": string,"pet_id": string,"prescribed_by"?: string | null,"route"?: string | null,"schedule_type": Database["public"]['Enums']["med_schedule"],"starts_at": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string,"dose_amount"?: number | null,"dose_unit"?: string | null,"ends_at"?: string | null,"id"?: string,"instructions"?: string | null,"interval_hours"?: number | null,"name"?: string,"pet_id"?: string,"prescribed_by"?: string | null,"route"?: string | null,"schedule_type"?: Database["public"]['Enums']["med_schedule"],"starts_at"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "medications_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medications_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"pets": {
                  Row: {
                    "archived_at": string | null,"birth_date": string | null,"birth_date_is_estimated": boolean | null,"breed": string | null,"color": string | null,"created_at": string,"created_by": string,"household_id": string,"id": string,"microchip": string | null,"name": string,"notes": string | null,"photo_path": string | null,"sex": Database["public"]['Enums']["pet_sex"],"species": Database["public"]['Enums']["pet_species"],"species_other": string | null,"sterilized": boolean | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"birth_date"?: string | null,"birth_date_is_estimated"?: boolean | null,"breed"?: string | null,"color"?: string | null,"created_at"?: string,"created_by"?: string,"household_id": string,"id"?: string,"microchip"?: string | null,"name": string,"notes"?: string | null,"photo_path"?: string | null,"sex"?: Database["public"]['Enums']["pet_sex"],"species": Database["public"]['Enums']["pet_species"],"species_other"?: string | null,"sterilized"?: boolean | null,"updated_at"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"birth_date"?: string | null,"birth_date_is_estimated"?: boolean | null,"breed"?: string | null,"color"?: string | null,"created_at"?: string,"created_by"?: string,"household_id"?: string,"id"?: string,"microchip"?: string | null,"name"?: string,"notes"?: string | null,"photo_path"?: string | null,"sex"?: Database["public"]['Enums']["pet_sex"],"species"?: Database["public"]['Enums']["pet_species"],"species_other"?: string | null,"sterilized"?: boolean | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pets_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pets_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"display_name": string,"id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"display_name": string,"id": string,"updated_at"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"display_name"?: string,"id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"created_at": string,"endpoint": string,"id": string,"last_used_at": string | null,"p256dh": string,"user_agent": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"created_at"?: string,"endpoint": string,"id"?: string,"last_used_at"?: string | null,"p256dh": string,"user_agent"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "auth"?: string,"created_at"?: string,"endpoint"?: string,"id"?: string,"last_used_at"?: string | null,"p256dh"?: string,"user_agent"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reminders": {
                  Row: {
                    "active": boolean,"body": string | null,"created_at": string,"created_by": string | null,"ends_at": string | null,"household_id": string,"id": string,"kind": Database["public"]['Enums']["reminder_kind"],"last_sent_at": string | null,"next_at": string,"pet_id": string,"recurrence": Json | null,"snoozed_until": string | null,"source_id": string | null,"source_type": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"body"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at"?: string | null,"household_id": string,"id"?: string,"kind": Database["public"]['Enums']["reminder_kind"],"last_sent_at"?: string | null,"next_at": string,"pet_id": string,"recurrence"?: Json | null,"snoozed_until"?: string | null,"source_id"?: string | null,"source_type"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"body"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at"?: string | null,"household_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["reminder_kind"],"last_sent_at"?: string | null,"next_at"?: string,"pet_id"?: string,"recurrence"?: Json | null,"snoozed_until"?: string | null,"source_id"?: string | null,"source_type"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reminders_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reminders_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reminders_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"vaccinations": {
                  Row: {
                    "applied_on": string,"batch_number": string | null,"clinic": string | null,"created_at": string,"created_by": string,"id": string,"next_due_on": string | null,"notes": string | null,"pet_id": string,"updated_at": string,"vaccine_name": string,"vet_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "applied_on": string,"batch_number"?: string | null,"clinic"?: string | null,"created_at"?: string,"created_by"?: string,"id"?: string,"next_due_on"?: string | null,"notes"?: string | null,"pet_id": string,"updated_at"?: string,"vaccine_name": string,"vet_name"?: string | null
                  }
                  Update: {
                    "applied_on"?: string,"batch_number"?: string | null,"clinic"?: string | null,"created_at"?: string,"created_by"?: string,"id"?: string,"next_due_on"?: string | null,"notes"?: string | null,"pet_id"?: string,"updated_at"?: string,"vaccine_name"?: string,"vet_name"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vaccinations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vaccinations_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"vet_visits": {
                  Row: {
                    "clinic": string | null,"created_at": string,"created_by": string,"diagnosis": string | null,"id": string,"next_visit_on": string | null,"notes": string | null,"pet_id": string,"reason": string,"treatment": string | null,"updated_at": string,"vet_name": string | null,"visited_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "clinic"?: string | null,"created_at"?: string,"created_by"?: string,"diagnosis"?: string | null,"id"?: string,"next_visit_on"?: string | null,"notes"?: string | null,"pet_id": string,"reason": string,"treatment"?: string | null,"updated_at"?: string,"vet_name"?: string | null,"visited_on": string
                  }
                  Update: {
                    "clinic"?: string | null,"created_at"?: string,"created_by"?: string,"diagnosis"?: string | null,"id"?: string,"next_visit_on"?: string | null,"notes"?: string | null,"pet_id"?: string,"reason"?: string,"treatment"?: string | null,"updated_at"?: string,"vet_name"?: string | null,"visited_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vet_visits_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vet_visits_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"weight_logs": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"measured_on": string,"notes": string | null,"pet_id": string,"updated_at": string,"weight_kg": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"measured_on": string,"notes"?: string | null,"pet_id": string,"updated_at"?: string,"weight_kg": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"measured_on"?: string,"notes"?: string | null,"pet_id"?: string,"updated_at"?: string,"weight_kg"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "weight_logs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "weight_logs_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_invite":
{ Args: { "p_code": string }; Returns: string
                           },
"advance_occurrence":
{ Args: { "p_at": string,"p_now": string,"p_recurrence": Json }; Returns: string
                           },
"can_access_pet":
{ Args: { "p_pet_id": string }; Returns: boolean
                           },
"can_edit_pet":
{ Args: { "p_pet_id": string }; Returns: boolean
                           },
"claim_due_reminders":
{ Args: Record<PropertyKey, never>; Returns: {
              "body": string,"household_id": string,"kind": Database["public"]['Enums']["reminder_kind"],"pet_id": string,"pet_name": string,"reminder_id": string,"source_id": string,"source_type": string,"title": string
            }[]
                           },
"generate_invite_code":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"household_role":
{ Args: { "p_household_id": string }; Returns: Database["public"]['Enums']["household_role"]
                           },
"is_household_member":
{ Args: { "p_household_id": string }; Returns: boolean
                           },
"log_dose_from_reminder":
{ Args: { "p_reminder_id": string }; Returns: string
                           },
"next_occurrence":
{ Args: { "p_at": string,"p_recurrence": Json }; Returns: string
                           },
"pet_id_from_path":
{ Args: { "p_name": string }; Returns: string
                           },
"register_push_subscription":
{ Args: { "p_auth": string,"p_endpoint": string,"p_p256dh": string,"p_user_agent": string }; Returns: string
                           },
"shares_household_with":
{ Args: { "p_user_id": string }; Returns: boolean
                           },
"snooze_reminder":
{ Args: { "p_minutes"?: number,"p_reminder_id": string }; Returns: string
                           }
          }
          Enums: {
            "deworming_kind": "internal"|"external"|"both","document_kind": "vaccine_card"|"prescription"|"lab_result"|"invoice"|"other","food_type": "dry"|"wet"|"raw"|"homemade"|"seeds"|"live"|"other","household_role": "admin"|"editor"|"viewer","med_log_status": "given"|"skipped","med_schedule": "interval"|"as_needed"|"once","pet_sex": "male"|"female"|"unknown","pet_species": "dog"|"cat"|"bird"|"reptile"|"rodent"|"rabbit"|"fish"|"other","reminder_kind": "vaccine"|"deworming"|"medication"|"vet_appointment"|"food_restock"|"grooming"|"custom"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "deworming_kind": ["internal", "external", "both"],"document_kind": ["vaccine_card", "prescription", "lab_result", "invoice", "other"],"food_type": ["dry", "wet", "raw", "homemade", "seeds", "live", "other"],"household_role": ["admin", "editor", "viewer"],"med_log_status": ["given", "skipped"],"med_schedule": ["interval", "as_needed", "once"],"pet_sex": ["male", "female", "unknown"],"pet_species": ["dog", "cat", "bird", "reptile", "rodent", "rabbit", "fish", "other"],"reminder_kind": ["vaccine", "deworming", "medication", "vet_appointment", "food_restock", "grooming", "custom"]
          }
        }
} as const
