"use client";

import { useEffect, useState } from "react";
import TeamCategoryList from "./TeamCategoryList";

const ADMIN_STORAGE_KEY = "hoogee-admin";

type Props = { teams: readonly string[] };

function getCanEdit(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(ADMIN_STORAGE_KEY) === "1";
}

/** Lukee ADMIN-kortista kirjautumisen sessionStoragesta; muokkaus vain kun admin on kirjautunut. */
export default function TeamCategoryListWithAdmin({ teams }: Props) {
  const [canEdit, setCanEdit] = useState(getCanEdit);

  useEffect(() => {
    const read = () =>
      setCanEdit(typeof sessionStorage !== "undefined" && sessionStorage.getItem(ADMIN_STORAGE_KEY) === "1");
    read();
    window.addEventListener("storage", read);
    window.addEventListener("focus", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("focus", read);
    };
  }, []);

  return <TeamCategoryList teams={teams} canEdit={canEdit} />;
}
