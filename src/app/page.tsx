import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import DeliveryLinks from "@/components/sections/DeliveryLinks";
import MenuSection from "@/components/sections/MenuSection";
import SauceShop from "@/components/sections/SauceShop";
import Locations from "@/components/sections/Locations";
import Story from "@/components/sections/Story";
import YouTubeSection from "@/components/sections/YouTubeSection";
import Reviews from "@/components/sections/Reviews";
import LoyaltyClub from "@/components/sections/LoyaltyClub";
import FloatingWhatsApp from "@/components/ui/FloatingWhatsApp";
import FloatingCartButton from "@/components/cart/FloatingCartButton";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <DeliveryLinks />
        <MenuSection />
        <SauceShop />
        <Locations />
        <Story />
        <YouTubeSection />
        <Reviews />
        <LoyaltyClub />
      </main>
      <Footer />
      {/* Botones flotantes: carrito arriba, WhatsApp abajo */}
      <FloatingCartButton />
      <FloatingWhatsApp />
    </>
  );
}
