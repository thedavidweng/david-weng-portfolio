import { bcAiEcosystemArchive } from "@/content/archives/bc-ai-ecosystem";
import { beatyBiodiversityMuseumArchive } from "@/content/archives/beaty-biodiversity-museum";
import { clientWorkArchive } from "@/content/archives/client-work";
import { filmVideoArchive } from "@/content/archives/film-video";
import { personalArchive } from "@/content/archives/personal";
import { personalVideoArchive } from "@/content/archives/personal-video";
import { theUpgradeAiArchive } from "@/content/archives/theupgrade-ai";
import type { ArchiveCollection, ArchiveGroup } from "@/types/content";

const archiveCollections: Record<ArchiveGroup, ArchiveCollection> = {
  "beaty-biodiversity-museum": beatyBiodiversityMuseumArchive,
  "bc-ai-ecosystem": bcAiEcosystemArchive,
  "theupgrade-ai": theUpgradeAiArchive,
  personal: personalArchive,
  "personal-video": personalVideoArchive,
  "client-work": clientWorkArchive,
  "film-video": filmVideoArchive,
};

export function getArchiveCollection(group: ArchiveGroup) {
  return archiveCollections[group];
}
