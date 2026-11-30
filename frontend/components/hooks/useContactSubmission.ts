import { useMemo } from "react";
import { useMutation, UseMutationResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import type ContactSubmission from "../entities/ContactSubmission";
import type { Locale } from "@/i18n/locales";

export default function useContactSubmission(
  locale: Locale
): UseMutationResult<unknown, Error, ContactSubmission, unknown> {
  const client = useMemo(
    () => new APIClient<unknown, ContactSubmission>(`/${locale}/contact/submissions/`),
    [locale]
  );

  return useMutation<unknown, Error, ContactSubmission>({
    mutationFn: (payload) => client.post(payload)
  });
}
