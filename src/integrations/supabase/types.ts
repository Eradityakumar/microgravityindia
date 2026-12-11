export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      bc_eligible: {
        Row: {
          created_at: string;
          email: string;
          ticket_ref: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          ticket_ref?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          ticket_ref?: string;
        };
        Relationships: [];
      };
      bc_meetings: {
        Row: {
          confidential: boolean;
          created_at: string;
          id: string;
          message: string;
          recipient: string;
          requester: string;
          slot: string | null;
          status: string;
          table_no: number | null;
          updated_at: string;
        };
        Insert: {
          confidential?: boolean;
          created_at?: string;
          id?: string;
          message?: string;
          recipient: string;
          requester: string;
          slot?: string | null;
          status?: string;
          table_no?: number | null;
          updated_at?: string;
        };
        Update: {
          confidential?: boolean;
          created_at?: string;
          id?: string;
          message?: string;
          recipient?: string;
          requester?: string;
          slot?: string | null;
          status?: string;
          table_no?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      bc_profiles: {
        Row: {
          availability: string[];
          bio: string;
          country: string;
          created_at: string;
          display_name: string;
          interests: string[];
          invitation_only: boolean;
          job_title: string;
          organization: string;
          review_status: string;
          sectors: string[];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          availability?: string[];
          bio?: string;
          country?: string;
          created_at?: string;
          display_name: string;
          interests?: string[];
          invitation_only?: boolean;
          job_title?: string;
          organization: string;
          review_status?: string;
          sectors?: string[];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          availability?: string[];
          bio?: string;
          country?: string;
          created_at?: string;
          display_name?: string;
          interests?: string[];
          invitation_only?: boolean;
          job_title?: string;
          organization?: string;
          review_status?: string;
          sectors?: string[];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      gmf_access_packages: {
        Row: {
          category: string;
          entitlements: string[];
        };
        Insert: {
          category: string;
          entitlements?: string[];
        };
        Update: {
          category?: string;
          entitlements?: string[];
        };
        Relationships: [];
      };
      gmf_activation: {
        Row: {
          business_connect_enabled: boolean;
          complimentary_enabled: boolean;
          delegate_accounts_enabled: boolean;
          emails_enabled: boolean;
          exhibitor_portal_enabled: boolean;
          gst_rate: number;
          id: boolean;
          merchant_address: string;
          merchant_gstin: string;
          merchant_name: string;
          payments_enabled: boolean;
          registration_enabled: boolean;
          test_mode: boolean;
          ticketing_enabled: boolean;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          business_connect_enabled?: boolean;
          complimentary_enabled?: boolean;
          delegate_accounts_enabled?: boolean;
          emails_enabled?: boolean;
          exhibitor_portal_enabled?: boolean;
          gst_rate?: number;
          id?: boolean;
          merchant_address?: string;
          merchant_gstin?: string;
          merchant_name?: string;
          payments_enabled?: boolean;
          registration_enabled?: boolean;
          test_mode?: boolean;
          ticketing_enabled?: boolean;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          business_connect_enabled?: boolean;
          complimentary_enabled?: boolean;
          delegate_accounts_enabled?: boolean;
          emails_enabled?: boolean;
          exhibitor_portal_enabled?: boolean;
          gst_rate?: number;
          id?: boolean;
          merchant_address?: string;
          merchant_gstin?: string;
          merchant_name?: string;
          payments_enabled?: boolean;
          registration_enabled?: boolean;
          test_mode?: boolean;
          ticketing_enabled?: boolean;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      gmf_activation_audit: {
        Row: {
          admin_id: string;
          change: Json;
          created_at: string;
          id: string;
        };
        Insert: {
          admin_id: string;
          change: Json;
          created_at?: string;
          id?: string;
        };
        Update: {
          admin_id?: string;
          change?: Json;
          created_at?: string;
          id?: string;
        };
        Relationships: [];
      };
      gmf_bc_messages: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          meeting_id: string;
          sender: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          meeting_id: string;
          sender: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          meeting_id?: string;
          sender?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_bc_messages_meeting_id_fkey";
            columns: ["meeting_id"];
            isOneToOne: false;
            referencedRelation: "bc_meetings";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_credential_checks: {
        Row: {
          allowed: boolean;
          checked_by: string;
          created_at: string;
          id: string;
          reason: string;
          ticket_ref: string;
          zone: string;
        };
        Insert: {
          allowed: boolean;
          checked_by: string;
          created_at?: string;
          id?: string;
          reason: string;
          ticket_ref: string;
          zone: string;
        };
        Update: {
          allowed?: boolean;
          checked_by?: string;
          created_at?: string;
          id?: string;
          reason?: string;
          ticket_ref?: string;
          zone?: string;
        };
        Relationships: [];
      };
      gmf_exhibitor_passes: {
        Row: {
          created_at: string;
          exhibitor_id: string;
          id: string;
          registration_id: string;
        };
        Insert: {
          created_at?: string;
          exhibitor_id: string;
          id?: string;
          registration_id: string;
        };
        Update: {
          created_at?: string;
          exhibitor_id?: string;
          id?: string;
          registration_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_exhibitor_passes_exhibitor_id_fkey";
            columns: ["exhibitor_id"];
            isOneToOne: false;
            referencedRelation: "gmf_exhibitors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmf_exhibitor_passes_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: true;
            referencedRelation: "gmf_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_exhibitors: {
        Row: {
          booth_count: number;
          booth_type: string;
          company: string;
          created_at: string;
          created_by: string;
          id: string;
          owner_email: string;
          status: string;
        };
        Insert: {
          booth_count?: number;
          booth_type: string;
          company: string;
          created_at?: string;
          created_by: string;
          id?: string;
          owner_email: string;
          status?: string;
        };
        Update: {
          booth_count?: number;
          booth_type?: string;
          company?: string;
          created_at?: string;
          created_by?: string;
          id?: string;
          owner_email?: string;
          status?: string;
        };
        Relationships: [];
      };
      gmf_inventory: {
        Row: {
          confirmed_count: number;
          id: boolean;
          participant_limit: number;
          sponsorship_limit: number;
          sponsorship_remaining: number;
        };
        Insert: {
          confirmed_count?: number;
          id?: boolean;
          participant_limit?: number;
          sponsorship_limit?: number;
          sponsorship_remaining?: number;
        };
        Update: {
          confirmed_count?: number;
          id?: boolean;
          participant_limit?: number;
          sponsorship_limit?: number;
          sponsorship_remaining?: number;
        };
        Relationships: [];
      };
      gmf_invoices: {
        Row: {
          created_at: string;
          document: Json;
          id: string;
          invoice_ref: string;
          payment_order_id: string | null;
          registration_id: string;
          test_mode: boolean;
        };
        Insert: {
          created_at?: string;
          document: Json;
          id?: string;
          invoice_ref: string;
          payment_order_id?: string | null;
          registration_id: string;
          test_mode?: boolean;
        };
        Update: {
          created_at?: string;
          document?: Json;
          id?: string;
          invoice_ref?: string;
          payment_order_id?: string | null;
          registration_id?: string;
          test_mode?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_invoices_payment_order_id_fkey";
            columns: ["payment_order_id"];
            isOneToOne: true;
            referencedRelation: "gmf_payment_orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmf_invoices_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: true;
            referencedRelation: "gmf_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_notifications: {
        Row: {
          body: string;
          created_at: string;
          dedupe_key: string | null;
          id: string;
          kind: string;
          recipient_email: string;
          reference_id: string;
          registration_id: string | null;
          status: string;
          subject: string;
          template_key: string;
        };
        Insert: {
          body?: string;
          created_at?: string;
          dedupe_key?: string | null;
          id?: string;
          kind?: string;
          recipient_email?: string;
          reference_id?: string;
          registration_id?: string | null;
          status?: string;
          subject?: string;
          template_key?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          dedupe_key?: string | null;
          id?: string;
          kind?: string;
          recipient_email?: string;
          reference_id?: string;
          registration_id?: string | null;
          status?: string;
          subject?: string;
          template_key?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_notifications_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "gmf_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_payment_orders: {
        Row: {
          amount_minor: number;
          base_minor: number;
          created_at: string;
          currency: string;
          gst_minor: number;
          gst_rate: number;
          id: string;
          provider_order_id: string | null;
          provider_payment_id: string | null;
          registration_id: string;
          status: string;
          test_mode: boolean;
        };
        Insert: {
          amount_minor?: number;
          base_minor: number;
          created_at?: string;
          currency?: string;
          gst_minor: number;
          gst_rate: number;
          id?: string;
          provider_order_id?: string | null;
          provider_payment_id?: string | null;
          registration_id: string;
          status?: string;
          test_mode?: boolean;
        };
        Update: {
          amount_minor?: number;
          base_minor?: number;
          created_at?: string;
          currency?: string;
          gst_minor?: number;
          gst_rate?: number;
          id?: string;
          provider_order_id?: string | null;
          provider_payment_id?: string | null;
          registration_id?: string;
          status?: string;
          test_mode?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_payment_orders_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: true;
            referencedRelation: "gmf_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_registrations: {
        Row: {
          amount_minor: number;
          category: string;
          checked_in_at: string | null;
          checked_in_by: string | null;
          consent: boolean;
          country: string;
          created_at: string;
          email: string;
          entitlements: string[];
          guest_roles: string[];
          id: string;
          name: string;
          organization: string;
          pass_code: string;
          payment_status: string;
          phone: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          role: string;
          status: string;
          ticket_ref: string | null;
          updated_at: string;
          user_id: string | null;
          verification_note: string;
        };
        Insert: {
          amount_minor?: number;
          category: string;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
          consent: boolean;
          country?: string;
          created_at?: string;
          email: string;
          entitlements?: string[];
          guest_roles?: string[];
          id?: string;
          name: string;
          organization: string;
          pass_code?: string;
          payment_status?: string;
          phone?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          role?: string;
          status?: string;
          ticket_ref?: string | null;
          updated_at?: string;
          user_id?: string | null;
          verification_note?: string;
        };
        Update: {
          amount_minor?: number;
          category?: string;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
          consent?: boolean;
          country?: string;
          created_at?: string;
          email?: string;
          entitlements?: string[];
          guest_roles?: string[];
          id?: string;
          name?: string;
          organization?: string;
          pass_code?: string;
          payment_status?: string;
          phone?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          role?: string;
          status?: string;
          ticket_ref?: string | null;
          updated_at?: string;
          user_id?: string | null;
          verification_note?: string;
        };
        Relationships: [];
      };
      gmf_sponsorship_enquiries: {
        Row: {
          admin_note: string;
          amount_minor: number;
          confirmed_logo_url: string;
          consent: boolean;
          contact_name: string;
          country: string;
          created_at: string;
          email: string;
          id: string;
          interested_tier: string;
          objectives: string;
          organization: string;
          payment_status: string;
          phone: string;
          position: string;
          public_approved: boolean;
          reference: string;
          requirements: string;
          sector: string;
          status: string;
          website: string;
        };
        Insert: {
          admin_note?: string;
          amount_minor?: number;
          confirmed_logo_url?: string;
          consent: boolean;
          contact_name: string;
          country: string;
          created_at?: string;
          email: string;
          id?: string;
          interested_tier?: string;
          objectives: string;
          organization: string;
          payment_status?: string;
          phone: string;
          position: string;
          public_approved?: boolean;
          reference?: string;
          requirements?: string;
          sector: string;
          status?: string;
          website?: string;
        };
        Update: {
          admin_note?: string;
          amount_minor?: number;
          confirmed_logo_url?: string;
          consent?: boolean;
          contact_name?: string;
          country?: string;
          created_at?: string;
          email?: string;
          id?: string;
          interested_tier?: string;
          objectives?: string;
          organization?: string;
          payment_status?: string;
          phone?: string;
          position?: string;
          public_approved?: boolean;
          reference?: string;
          requirements?: string;
          sector?: string;
          status?: string;
          website?: string;
        };
        Relationships: [];
      };
      gmf_sponsorship_slots: {
        Row: {
          agreement_note: string;
          benefits: string[];
          booth_count: number;
          enquiry_id: string | null;
          slot: number;
          status: string;
        };
        Insert: {
          agreement_note?: string;
          benefits?: string[];
          booth_count?: number;
          enquiry_id?: string | null;
          slot: number;
          status?: string;
        };
        Update: {
          agreement_note?: string;
          benefits?: string[];
          booth_count?: number;
          enquiry_id?: string | null;
          slot?: number;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_sponsorship_slots_enquiry_id_fkey";
            columns: ["enquiry_id"];
            isOneToOne: true;
            referencedRelation: "gmf_sponsorship_enquiries";
            referencedColumns: ["id"];
          },
        ];
      };
      gmf_test_users: {
        Row: {
          authorized_by: string;
          created_at: string;
          user_id: string;
        };
        Insert: {
          authorized_by: string;
          created_at?: string;
          user_id: string;
        };
        Update: {
          authorized_by?: string;
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      gmf_vip_audit: {
        Row: {
          action: string;
          actor: string;
          basis: string;
          created_at: string;
          id: string;
          note: string;
          registration_id: string;
        };
        Insert: {
          action: string;
          actor: string;
          basis: string;
          created_at?: string;
          id?: string;
          note?: string;
          registration_id: string;
        };
        Update: {
          action?: string;
          actor?: string;
          basis?: string;
          created_at?: string;
          id?: string;
          note?: string;
          registration_id?: string;
        };
        Relationships: [];
      };
      gmf_vip_grants: {
        Row: {
          basis: string;
          exhibitor_id: string | null;
          granted_at: string;
          granted_by: string;
          id: string;
          registration_id: string;
          revoked_at: string | null;
          revoked_by: string | null;
        };
        Insert: {
          basis: string;
          exhibitor_id?: string | null;
          granted_at?: string;
          granted_by: string;
          id?: string;
          registration_id: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
        };
        Update: {
          basis?: string;
          exhibitor_id?: string | null;
          granted_at?: string;
          granted_by?: string;
          id?: string;
          registration_id?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "gmf_vip_grants_exhibitor_id_fkey";
            columns: ["exhibitor_id"];
            isOneToOne: false;
            referencedRelation: "gmf_exhibitors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gmf_vip_grants_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "gmf_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      interest_requests: {
        Row: {
          consent: boolean;
          created_at: string;
          email: string;
          id: string;
          kind: string;
          message: string;
          name: string;
          organization: string;
          reference: string;
          status: string;
        };
        Insert: {
          consent: boolean;
          created_at?: string;
          email: string;
          id?: string;
          kind: string;
          message?: string;
          name: string;
          organization: string;
          reference?: string;
          status?: string;
        };
        Update: {
          consent?: boolean;
          created_at?: string;
          email?: string;
          id?: string;
          kind?: string;
          message?: string;
          name?: string;
          organization?: string;
          reference?: string;
          status?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      gmf_staff_roles: {
        Row: {
          assigned_by: string | null;
          created_at: string;
          staff_role: string;
          user_id: string;
        };
        Insert: {
          assigned_by?: string | null;
          created_at?: string;
          staff_role: string;
          user_id: string;
        };
        Update: {
          assigned_by?: string | null;
          created_at?: string;
          staff_role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      gmf_event_settings: {
        Row: {
          abstract_deadline: string;
          abstract_portal_enabled: boolean;
          dates_confirmed: boolean;
          duration_days: number;
          end_iso: string;
          event_name: string;
          focus_areas: string[];
          id: boolean;
          proposed_dates: string;
          proposed_presentations: number;
          proposed_workshops: number;
          short_name: string;
          start_iso: string;
          target_b2b_meetings: string;
          target_booths: number;
          target_participants: number;
          theme: string;
          updated_at: string;
          updated_by: string | null;
          venue_city: string;
          venue_confirmed: boolean;
          venue_name: string;
        };
        Insert: Partial<Database["public"]["Tables"]["gmf_event_settings"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["gmf_event_settings"]["Row"]>;
        Relationships: [];
      };
      gmf_partners: {
        Row: {
          category: string;
          confirmation_status: string;
          created_at: string;
          description: string;
          display_order: number;
          id: string;
          logo_url: string;
          name: string;
          published: boolean;
          slug: string;
          updated_at: string;
          website_url: string;
        };
        Insert: {
          category: string;
          confirmation_status?: string;
          created_at?: string;
          description?: string;
          display_order?: number;
          id?: string;
          logo_url?: string;
          name: string;
          published?: boolean;
          slug: string;
          updated_at?: string;
          website_url?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_partners"]["Insert"]>;
        Relationships: [];
      };
      gmf_speakers: {
        Row: {
          bio: string;
          category: string;
          confirmation_status: string;
          country: string;
          created_at: string;
          designation: string;
          display_order: number;
          full_name: string;
          id: string;
          organization: string;
          photo_url: string;
          published: boolean;
          session_details: string;
          session_title: string;
          updated_at: string;
        };
        Insert: {
          bio?: string;
          category: string;
          confirmation_status?: string;
          country?: string;
          created_at?: string;
          designation?: string;
          display_order?: number;
          full_name: string;
          id?: string;
          organization?: string;
          photo_url?: string;
          published?: boolean;
          session_details?: string;
          session_title?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_speakers"]["Insert"]>;
        Relationships: [];
      };
      gmf_programme_sessions: {
        Row: {
          category: string;
          created_at: string;
          day: number;
          description: string;
          display_order: number;
          end_time: string;
          id: string;
          published: boolean;
          room: string;
          session_date: string;
          speaker_summary: string;
          start_time: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          day: number;
          description?: string;
          display_order?: number;
          end_time?: string;
          id?: string;
          published?: boolean;
          room?: string;
          session_date: string;
          speaker_summary?: string;
          start_time?: string;
          title: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_programme_sessions"]["Insert"]>;
        Relationships: [];
      };
      gmf_ticket_categories: {
        Row: {
          active: boolean;
          benefits: string[];
          code: string;
          description: string;
          duration_label: string;
          name: string;
          price_minor: number;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          benefits?: string[];
          code: string;
          description?: string;
          duration_label: string;
          name: string;
          price_minor: number;
          sort_order?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_ticket_categories"]["Insert"]>;
        Relationships: [];
      };
      gmf_exhibition_packages: {
        Row: {
          active: boolean;
          allocated_count: number;
          code: string;
          description: string;
          dimensions: string;
          name: string;
          price_minor: number;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          allocated_count: number;
          code: string;
          description?: string;
          dimensions: string;
          name: string;
          price_minor: number;
          sort_order?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_exhibition_packages"]["Insert"]>;
        Relationships: [];
      };
      gmf_exhibition_booths: {
        Row: {
          assigned_company: string;
          booth_code: string;
          created_at: string;
          dimensions: string;
          exhibitor_id: string | null;
          floor_plan_published: boolean;
          id: string;
          package_code: string;
          status: string;
          updated_at: string;
        };
        Insert: {
          assigned_company?: string;
          booth_code: string;
          created_at?: string;
          dimensions: string;
          exhibitor_id?: string | null;
          floor_plan_published?: boolean;
          id?: string;
          package_code: string;
          status?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_exhibition_booths"]["Insert"]>;
        Relationships: [];
      };
      gmf_exhibition_applications: {
        Row: {
          admin_note: string;
          amount_minor: number;
          assigned_booth_id: string | null;
          booth_count: number;
          company_name: string;
          company_profile: string;
          consent: boolean;
          contact_name: string;
          country: string;
          created_at: string;
          email: string;
          id: string;
          package_code: string;
          payment_status: string;
          phone: string;
          reference: string;
          requirements: string;
          status: string;
          updated_at: string;
          website: string;
        };
        Insert: {
          admin_note?: string;
          amount_minor?: number;
          assigned_booth_id?: string | null;
          booth_count?: number;
          company_name: string;
          company_profile?: string;
          consent: boolean;
          contact_name: string;
          country: string;
          created_at?: string;
          email: string;
          id?: string;
          package_code: string;
          payment_status?: string;
          phone: string;
          reference?: string;
          requirements?: string;
          status?: string;
          updated_at?: string;
          website?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_exhibition_applications"]["Insert"]>;
        Relationships: [];
      };
      gmf_sponsorship_tiers: {
        Row: {
          benefits: string[];
          brochure_url: string;
          code: string;
          name: string;
          price_minor: number;
          published: boolean;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          benefits?: string[];
          brochure_url?: string;
          code: string;
          name: string;
          price_minor: number;
          published?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_sponsorship_tiers"]["Insert"]>;
        Relationships: [];
      };
      gmf_abstracts: {
        Row: {
          abstract_text: string;
          author_name: string;
          category: string;
          co_authors: string;
          country: string;
          created_at: string;
          email: string;
          id: string;
          institution: string;
          keywords: string[];
          pdf_filename: string;
          pdf_storage_path: string;
          status: string;
          submission_ref: string;
          title: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          abstract_text: string;
          author_name: string;
          category: string;
          co_authors?: string;
          country: string;
          created_at?: string;
          email: string;
          id?: string;
          institution: string;
          keywords?: string[];
          pdf_filename?: string;
          pdf_storage_path?: string;
          status?: string;
          submission_ref?: string;
          title: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_abstracts"]["Insert"]>;
        Relationships: [];
      };
      gmf_abstract_reviews: {
        Row: {
          abstract_id: string;
          assigned_by: string;
          comments: string;
          created_at: string;
          id: string;
          recommendation: string;
          reviewed_at: string | null;
          reviewer_id: string;
        };
        Insert: {
          abstract_id: string;
          assigned_by: string;
          comments?: string;
          created_at?: string;
          id?: string;
          recommendation?: string;
          reviewed_at?: string | null;
          reviewer_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_abstract_reviews"]["Insert"]>;
        Relationships: [];
      };
      gmf_meeting_slots: {
        Row: {
          active: boolean;
          capacity_tables: number;
          day: number;
          label: string;
          location: string;
          slot_code: string;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          capacity_tables?: number;
          day: number;
          label: string;
          location?: string;
          slot_code: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_meeting_slots"]["Insert"]>;
        Relationships: [];
      };
      gmf_email_templates: {
        Row: {
          active: boolean;
          body_template: string;
          subject: string;
          template_key: string;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          body_template: string;
          subject: string;
          template_key: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_email_templates"]["Insert"]>;
        Relationships: [];
      };
      gmf_planning_tasks: {
        Row: {
          assignee: string;
          created_at: string;
          created_by: string | null;
          deadline: string | null;
          description: string;
          id: string;
          notes: string;
          priority: string;
          status: string;
          title: string;
          updated_at: string;
          workstream: string;
        };
        Insert: {
          assignee?: string;
          created_at?: string;
          created_by?: string | null;
          deadline?: string | null;
          description?: string;
          id?: string;
          notes?: string;
          priority?: string;
          status?: string;
          title: string;
          updated_at?: string;
          workstream: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_planning_tasks"]["Insert"]>;
        Relationships: [];
      };
      gmf_food_vendors: {
        Row: {
          contact_name: string;
          created_at: string;
          cuisine: string;
          email: string;
          id: string;
          notes: string;
          phone: string;
          stall_fee_minor: number;
          status: string;
          updated_at: string;
          vendor_name: string;
        };
        Insert: {
          contact_name?: string;
          created_at?: string;
          cuisine?: string;
          email?: string;
          id?: string;
          notes?: string;
          phone?: string;
          stall_fee_minor?: number;
          status?: string;
          updated_at?: string;
          vendor_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_food_vendors"]["Insert"]>;
        Relationships: [];
      };
      gmf_financial_budgets: {
        Row: {
          category: string;
          id: string;
          kind: string;
          label: string;
          notes: string;
          projected_minor: number;
          updated_at: string;
        };
        Insert: {
          category: string;
          id?: string;
          kind: string;
          label: string;
          notes?: string;
          projected_minor: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_financial_budgets"]["Insert"]>;
        Relationships: [];
      };
      gmf_financial_records: {
        Row: {
          amount_minor: number;
          category: string;
          created_at: string;
          description: string;
          id: string;
          occurred_on: string;
          record_type: string;
          recorded_by: string;
          reference: string;
          status: string;
        };
        Insert: {
          amount_minor: number;
          category: string;
          created_at?: string;
          description: string;
          id?: string;
          occurred_on?: string;
          record_type: string;
          recorded_by: string;
          reference?: string;
          status?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_financial_records"]["Insert"]>;
        Relationships: [];
      };
      gmf_audit_logs: {
        Row: {
          action: string;
          actor_id: string;
          actor_role: string;
          created_at: string;
          details: Json;
          entity_id: string;
          entity_type: string;
          id: string;
        };
        Insert: {
          action: string;
          actor_id: string;
          actor_role?: string;
          created_at?: string;
          details?: Json;
          entity_id?: string;
          entity_type: string;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gmf_audit_logs"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      gmf_activation_update: {
        Args: {
          p_address: string;
          p_admin: string;
          p_approval: string;
          p_flags: Json;
          p_gst: number;
          p_gstin: string;
          p_merchant: string;
        };
        Returns: undefined;
      };
      gmf_admin_vip: {
        Args: {
          p_action: string;
          p_admin: string;
          p_basis: string;
          p_note: string;
          p_registration: string;
        };
        Returns: undefined;
      };
      gmf_allocate_sponsor: {
        Args: {
          p_admin: string;
          p_benefits: string[];
          p_booths: number;
          p_enquiry: string;
          p_note: string;
          p_slot: number;
          p_status: string;
        };
        Returns: undefined;
      };
      gmf_assign_exhibitor_pass: {
        Args: {
          p_email: string;
          p_name: string;
          p_organization: string;
          p_owner: string;
          p_owner_email: string;
          p_role: string;
        };
        Returns: string;
      };
      gmf_designate_exhibitor_vip: {
        Args: { p_owner: string; p_owner_email: string; p_registration: string };
        Returns: undefined;
      };
      gmf_public_commercial_status: { Args: never; Returns: Json };
      gmf_review_registration: {
        Args: {
          p_action: string;
          p_admin: string;
          p_entitlements: string[];
          p_id: string;
          p_note: string;
        };
        Returns: {
          amount_minor: number;
          category: string;
          consent: boolean;
          created_at: string;
          email: string;
          entitlements: string[];
          guest_roles: string[];
          id: string;
          name: string;
          organization: string;
          payment_status: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          role: string;
          status: string;
          ticket_ref: string | null;
          updated_at: string;
          user_id: string | null;
          verification_note: string;
        };
        SetofOptions: {
          from: "*";
          to: "gmf_registrations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      gmf_verify_credential: {
        Args: { p_admin: string; p_ticket: string; p_zone: string };
        Returns: Json;
      };
      gmf_approve_exhibition_application: {
        Args: {
          p_admin: string;
          p_application_id: string;
          p_booth_id: string;
          p_note: string;
          p_payment_status: string;
          p_status: string;
        };
        Returns: undefined;
      };
      has_staff_role: {
        Args: { _roles: string[]; _user_id: string };
        Returns: boolean;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "moderator" | "user";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const;
