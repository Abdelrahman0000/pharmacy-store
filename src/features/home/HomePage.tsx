import { Hero } from './Hero';
import { TrustStrip } from './TrustStrip';
import { CategoryDiscovery } from './CategoryDiscovery';
import { FeaturedProducts } from './FeaturedProducts';
import { Campaign } from './Campaign';
import { DeliverySection } from './DeliverySection';
import { OffersSection } from './OffersSection';

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <CategoryDiscovery />
      <FeaturedProducts />
      <Campaign />
      <DeliverySection />
      <OffersSection />
    </>
  );
}
