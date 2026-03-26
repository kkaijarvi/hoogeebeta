import { redirect } from "next/navigation";

/**
 * /admin ohjataan etusivulle, koska admin-kirjautuminen ja muokkaus
 * tapahtuu inline admin-kortissa (etusivulla ja joukkuesivuilla).
 */
export default function AdminPage() {
  redirect("/");
}
