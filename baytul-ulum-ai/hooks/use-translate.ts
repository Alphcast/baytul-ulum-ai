"use client";

import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface TranslateParams {
  text: string;
  language: string;
}

async function translateText({
  text,
  language,
}: TranslateParams): Promise<string> {
  console.log("[useTranslate] Translating to:", language, "| Text length:", text.length);

  const resp = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    console.error("[useTranslate] Error response:", resp.status, body);
    throw new Error(`Translation failed: ${resp.status}`);
  }

  const data = await resp.json();
  console.log("[useTranslate] Translation received, length:", data.translation?.length);
  return data.translation;
}

export function useTranslateMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: translateText,
    onError: () => {
      toast.error("Translation failed. Please try again.");
    },
  });

  const mutate = useCallback(
    (
      params: TranslateParams,
      options?: {
        onSuccess?: (data: string) => void;
        onError?: (err: Error) => void;
      }
    ) => {
      mutation.mutate(params, {
        onSuccess: (data) => {
          options?.onSuccess?.(data);
        },
        onError: (err) => {
          console.error("[useTranslate] Mutation error:", err);
          options?.onError?.(err as Error);
        },
      });
    },
    [mutation]
  );

  return { mutate, isPending: mutation.isPending };
}
