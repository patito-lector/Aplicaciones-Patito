import { createFileRoute } from "@tanstack/react-router";
import { WineBottleIntro } from "@/components/helio/WineBottleIntro";
import { ScrollMarquee } from "@/components/motion/ScrollMarquee";
import { ExperiencesShowcase } from "@/components/sections/ExperiencesShowcase";
import { HorizontalStrip } from "@/components/sections/HorizontalStrip";
import { PairingsSection } from "@/components/sections/PairingsSection";
import { PlaceSection } from "@/components/sections/PlaceSection";
import { ReserveCta } from "@/components/sections/ReserveCta";
import { Storytelling } from "@/components/sections/Storytelling";
import { VinaSection } from "@/components/sections/VinaSection";
import { WinesSection } from "@/components/sections/WinesSection";
import { brand } from "@/data/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(`${brand.fullName} — El arte de vivir el vino`, "Viñedos, vinos de autor y experiencias de cata en el Valle de Colchagua. Una viña boutique ficticia para recorrer, degustar y reservar."),
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <WineBottleIntro />
      <Storytelling />
      <VinaSection />
      <WinesSection />
      <ScrollMarquee words={["Cabernet Sauvignon", "Carménère", "Merlot", "Sauvignon Blanc", "Rosé"]} className="bg-carbon text-cream" />
      <ExperiencesShowcase />
      <PairingsSection />
      <PlaceSection />
      <HorizontalStrip />
      <ScrollMarquee words={["Colchagua", "Cosecha", "Barrica", "Cata", "Sobremesa"]} direction={-1} className="bg-background text-burgundy" />
      <ReserveCta />
    </>
  );
}
