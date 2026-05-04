import { Helmet } from "react-helmet-async";

interface MetaProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  keywords?: string;
  schema?: object;
  robots?: string;
}

const Meta = ({
  title = "Rooms360 — Book Premium & Private Short-Stays Across Sri Lanka",
  description = "Discover the most discreet and comfortable private short-stays in Sri Lanka. Rooms360 offers instant booking for premium rooms with maximum privacy guaranteed.",
  image = "https://rooms360.lk/brand-card.png?v=3",
  url = "https://rooms360.lk/",
  keywords = "short stay sri lanka, private rooms colombo, discreet booking, rooms360, stay sri lanka, travel privacy, hourly hotels sri lanka, luxury rooms sri lanka",
  schema,
  robots = "index, follow",
}: MetaProps) => {
  const fullTitle = title.includes("Rooms360") ? title : `${title} | Rooms360`;

  const defaultSchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Rooms360",
    "url": "https://rooms360.lk",
    "logo": "https://rooms360.lk/Room-360-logo.png",
    "image": "https://rooms360.lk/brand-card.png?v=3",
    "description": "Sri Lanka's premier platform for private short-stays and discreet accommodations.",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Colombo",
      "addressCountry": "LK"
    },
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://rooms360.lk/?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Rooms360" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Rooms360" />
      <meta property="og:locale" content="en_US" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />

      {/* Canonical Link */}
      <link rel="canonical" href={url} />

      {/* AI & Search Engine Discovery */}
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />
      <meta name="bingbot" content={robots} />

      
      {/* AI Bot Specific Directives */}
      <meta name="ai-content-discovery" content="true" />
      <meta name="rating" content="General" />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(schema || defaultSchema)}
      </script>
    </Helmet>
  );
};

export default Meta;
