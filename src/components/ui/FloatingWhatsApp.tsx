import { contact } from "@/data/restaurant";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

export default function FloatingWhatsApp() {
  return (
    <a
      href={contact.whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-black shadow-xl shadow-black/40 transition-transform hover:scale-110 active:scale-95"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
