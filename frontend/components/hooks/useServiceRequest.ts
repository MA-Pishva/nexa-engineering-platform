import { useMemo } from "react";
import { useMutation, UseMutationResult } from "@tanstack/react-query";
import APIClient from "@/components/services/api-client";
import type { Locale } from "@/i18n/locales";
import type ServiceRequest from "@/components/entities/ServiceRequest";
import type Company from "@/components/entities/Company";


export type CompanyCreatePayload = Omit<Company, "id" | "city" | "website"> & {
  city: number;
  website?: string;
};

export type ServiceRequestCreatePayload = Pick<
  ServiceRequest,
  "service" | "contact_full_name" | "contact_job_title" | "details"
> & {
  company: CompanyCreatePayload;
};

export default function useServiceRequest(
  locale: Locale
): UseMutationResult<ServiceRequest, Error, ServiceRequestCreatePayload, unknown> {
  const client = useMemo(
    () =>
      new APIClient<ServiceRequest, ServiceRequestCreatePayload>(
        `/${locale}/services/service-requests/`
      ),
    [locale]
  );

  return useMutation<ServiceRequest, Error, ServiceRequestCreatePayload>({
    mutationFn: async (payload: ServiceRequestCreatePayload) => {
      try {
        return await client.post(payload);
      } catch (e: any) {
        const data = e?.response?.data;
        const msg =
          typeof data === "string"
            ? data
            : data
            ? JSON.stringify(data)
            : e?.message;
        throw new Error(msg || "Request failed");
      }
    },
  });
}
