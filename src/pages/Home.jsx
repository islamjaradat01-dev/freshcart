import { PageTitle } from "../components/ui/Common";
import HeroSlider from "../components/home/HeroSlider";
import FeaturesStrip from "../components/layout/FeaturesStrip";
import { CategorySection, FeaturedProducts, Newsletter, PromoBanners } from "../components/home/HomeSections";

export default function Home() {
  return (
    <>
      <PageTitle title="Fresh Products Delivered to your Door" />
      <HeroSlider />
      <div className="relative z-10 -mt-8">
        <FeaturesStrip />
      </div>
      <CategorySection />
      <PromoBanners />
      <FeaturedProducts />
      <Newsletter />
    </>
  );
}
