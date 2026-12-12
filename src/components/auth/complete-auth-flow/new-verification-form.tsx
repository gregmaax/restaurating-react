"use client";

import { useSearchParams } from "next/navigation";
import { BeatLoader } from "react-spinners";
import { useRef, useEffect, useState } from "react";
import { newVerification } from "~/actions/new-verification";
import CardWrapper from "../card-wrapper";
import FormSuccess from "~/components/form-success";
import FormError from "~/components/form-error";

export default function NewVerificationForm() {
  const token = useSearchParams().get("token");
  const [result, setResult] = useState<{
    token: string;
    success?: string;
    error?: string;
  }>();
  const request = useRef<{
    token: string;
    promise: ReturnType<typeof newVerification>;
  } | null>(null);

  useEffect(() => {
    if (!token) return;
    if (request.current?.token !== token) {
      request.current = { token, promise: newVerification(token) };
    }
    let active = true;
    request.current.promise.then(
      (data) => {
        if (active) setResult({ token, ...data });
      },
      () => {
        if (active) setResult({ token, error: "Erreur inattendue" });
      },
    );
    return () => {
      active = false;
    };
  }, [token]);

  const { success, error } = !token
    ? { error: "Token introuvable" }
    : result?.token === token
      ? result
      : {};
  return (
    <CardWrapper
      headerLabel="Confirmer votre vérification"
      backButtonLabel="Retour à la page de connexion"
      backButtonHref="/auth/signin"
    >
      <div className="flex w-full items-center justify-center">
        {!success && !error && <BeatLoader />}

        <FormSuccess message={success} />
        {!success && <FormError message={error} />}
      </div>
    </CardWrapper>
  );
}
