import { editions, organizers, coOrganizers, allianceSummary } from "@/lib/gmf-content";

export function EventStructuredData({ edition }: { edition: keyof typeof editions }) {
  const e = editions[edition];
  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `Global Microgravity Forum ${e.name} 2027`,
    startDate: edition === "india" ? "2027-02-15" : "2027-01-25",
    endDate: edition === "india" ? "2027-02-16" : "2027-01-26",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: edition === "india" ? "Bengaluru" : "Root D4, Lucerne region",
        addressCountry: edition === "india" ? "IN" : "CH",
      },
    },
    description: `An independent scientific and industrial conference connecting research, innovation and investment. ${edition === "india" ? allianceSummary : ""}`,
    ...(edition === "india"
      ? {
          organizer: organizers.map(([name]) => ({
            "@type": "Organization",
            name,
            url: "https://microgravityindia.com/organizers",
          })),
          contributor: coOrganizers.map(([name]) => ({
            "@type": "Organization",
            name,
            description: "Co-Organizer",
            url: "https://microgravityindia.com/organizers",
          })),
        }
      : {}),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
