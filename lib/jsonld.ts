import { aboutContent, contactContent, heroContent, servicesContent, siteIdentity } from "@/content/site";
import { getLocalizedText, getLocalizedValue } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";
import type { Locale, ProjectItem } from "@/types/content";

const socialProfiles = [
  contactContent.linkedinHref,
  contactContent.instagramHref,
  contactContent.githubHref,
  aboutContent.homepageHref,
];

export function buildPersonSchema(locale: Locale) {
  const services = servicesContent.items;

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteIdentity.fullName,
    givenName: "David",
    familyName: "Weng",
    alternateName: siteIdentity.name,
    jobTitle: getLocalizedValue(siteIdentity.roles, locale),
    description: getLocalizedText(heroContent.support, locale),
    url: SITE_URL,
    email: contactContent.email,
    sameAs: socialProfiles,
    worksFor: {
      "@type": "Organization",
      name: siteIdentity.name,
      url: SITE_URL,
    },
    knowsAbout: siteIdentity.knowsAbout,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: getLocalizedText(s.title, locale),
          description: getLocalizedText(s.description, locale),
        },
      })),
    },
  };
}

export function buildOrganizationSchema(locale: Locale) {
  const services = servicesContent.items;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteIdentity.name,
    alternateName: siteIdentity.fullName,
    description: getLocalizedText(heroContent.support, locale),
    url: SITE_URL,
    email: contactContent.email,
    logo: `${SITE_URL}/brand/og-image.png`,
    sameAs: socialProfiles,
    contactPoint: {
      "@type": "ContactPoint",
      email: contactContent.email,
      contactType: "customer service",
    },
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      name: getLocalizedText(s.title, locale),
      description: getLocalizedText(s.description, locale),
    })),
  };
}

export function buildWebSiteSchema(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteIdentity.name,
    url: SITE_URL,
    description: getLocalizedText(heroContent.support, locale),
    inLanguage: ["en", "zh"],
  };
}

export function buildCreativeWorkSchema(project: ProjectItem, locale: Locale) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: getLocalizedText(project.title, locale),
    description: getLocalizedText(project.summary, locale),
    creator: {
      "@type": "Person",
      name: siteIdentity.fullName,
      url: SITE_URL,
    },
    dateCreated: project.year,
    keywords: getLocalizedValue(project.roles, locale).join(", "),
  };

  if (project.coverImage) {
    schema.image = `${SITE_URL}${project.coverImage}`;
    schema.thumbnailUrl = `${SITE_URL}${project.coverImage}`;
  }

  return schema;
}
