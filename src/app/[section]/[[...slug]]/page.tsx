import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/Navbar";
type Props = { params: Promise<{ section: string; slug?: string[] }> };
export async function generateMetadata({ params }: Props) {
  return {
    title:
      (await params).section === "privacy"
        ? "Privacy Policy | Saaral"
        : "Terms | Saaral",
    robots: { index: false },
  };
}
export default async function Page({ params }: Props) {
  const { section, slug } = await params;
  if (["villas", "lands", "lands-plots", "properties"].includes(section))
    permanentRedirect("/#offerings");
  if (slug) notFound();
  if (section === "about" || section === "contact")
    permanentRedirect("/#" + section);
  if (section !== "privacy" && section !== "terms") notFound();
  return (
    <>
      <Navbar />
      <main className="inner">
        <section>
          <small>Draft · Pending business review</small>
          <h1>
            {section === "privacy" ? "Privacy Policy" : "Terms and Conditions"}
          </h1>
          <p>
            {section === "privacy"
              ? "When connected, we store your contact details, interest and message in Supabase for follow-up by authorised staff. Admin sign-in uses a session cookie. Contact us for access or deletion requests. Retention period and privacy contact pending."
              : "Photography is illustrative. Confirm availability, boundaries and documents independently before committing. An enquiry does not reserve a property. Business identity and jurisdiction pending."}
          </p>
        </section>
      </main>
    </>
  );
}
