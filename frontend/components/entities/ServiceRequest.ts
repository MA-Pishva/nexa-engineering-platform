import Company from "./Company";

export default interface ServiceRequest {
  id: number;
  company: Company;
  service: number;
  contact_full_name: string;
  contact_job_title: string;
  details: string;
  status?: string;
  submitted_at?: string;
}
