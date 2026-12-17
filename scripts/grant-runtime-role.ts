import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const directUrl = process.env.DIRECT_URL;
if (!directUrl) throw new Error('DIRECT_URL is required');
const admin = new PrismaClient({ datasources: { db: { url: directUrl } } });

try {
  await admin.$executeRawUnsafe('REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM maxcare_app');
  await admin.$executeRawUnsafe('REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM maxcare_app');
  await admin.$executeRawUnsafe('GRANT USAGE ON SCHEMA public TO maxcare_app');
  await admin.$executeRawUnsafe('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE branches, branch_members, settings, audit_log, patients, patient_caregivers, patient_consents, patient_contact_consents, medications, treatments, refill_cycles, cycle_status_events, deliveries, activities, saved_views, tasks, task_events, task_custom_types, company_activities, deal_line_items, deals, doctor_medical_centers, doctor_specialties, doctors, dose_logs, dose_schedules, external_purchases, health_conditions, inventory_entries, label_templates, medical_centers, medical_specialties, dose_units, medication_attachments, patient_conditions, patient_doctors, message_templates, import_jobs, menu_items, roles, role_menu_items, medication_stock_marks, patient_transfers, patient_transfer_treatments, automation_rules, automation_runs, pipelines, pipeline_stages, custom_properties, whatsapp_inbound, whatsapp_accounts, telegram_accounts, telegram_links, telegram_link_tokens, notices, outbox_messages, password_reset_pin, job_runs, refill_cycles_h, cycle_status_events_h, deliveries_h, outbox_messages_h, notices_h, whatsapp_inbound_h, activities_h, tasks_h, "user", session, account, verification, organization, member, invitation TO maxcare_app');
  // global_numeric_id_seq is intentionally unowned (shared across 40 tables), so it
  // doesn't inherit privileges from any table's GRANT above and needs its own.
  await admin.$executeRawUnsafe('GRANT USAGE, SELECT ON SEQUENCE global_numeric_id_seq TO maxcare_app');
  console.info('Runtime database privileges are up to date.');
} finally {
  await admin.$disconnect();
}
