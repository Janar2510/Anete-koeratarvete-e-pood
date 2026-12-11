import { SiteShell } from "@/components/sites/mummu/shell/site-shell";
import { Hero } from "@/components/sites/mummu/hero/hero";
import { Brand } from "@/components/sites/mummu/story/brand";
import { LineaStory } from "@/components/sites/mummu/story/linea-story";
import { Prodotti } from "@/components/sites/mummu/prodotti/prodotti";
import { LinesSection } from "@/components/sites/mummu/story/lines-section";
import { HomeExtras } from "@/components/sites/mummu/pages/home-extras";

export default function Home() {
  return (
    <SiteShell>
      <Hero />
      <Brand />
      <LineaStory />
      <Prodotti />
      <LinesSection />
      <HomeExtras />
    </SiteShell>
  );
}
