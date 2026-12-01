"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react/ArrowLeft";
import { useRouter } from "next/navigation";

export default function ProfileBackButton() {
  const router = useRouter();

  function goBack() {
    const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
    const canGoBack = navigation?.canGoBack ?? window.history.length > 1;
    if (canGoBack) {
      router.back();
    } else {
      router.replace("/explore");
    }
  }

  return (
    <button type="button" className="demo-button secondary" onClick={goBack}>
      <ArrowLeftIcon size={16} aria-hidden="true" />
      Back
    </button>
  );
}
