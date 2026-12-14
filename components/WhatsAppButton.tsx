import { IconChat } from "@/components/icons";
import { site } from "@/lib/site";

export default function WhatsAppButton() {
  return (
    <aside aria-label="Quick contact">
      <a
        href={site.whatsappHref}
        aria-label="Chat with us on WhatsApp"
        className="group fixed bottom-5 right-5 z-40 flex items-center rounded-full bg-peacock px-4 py-3 text-white shadow-lg shadow-black/25 transition-transform hover:scale-105 focus-visible:outline-royal"
      >
        <IconChat className="size-6 shrink-0" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:ml-2 group-hover:max-w-[8rem] group-focus-visible:ml-2 group-focus-visible:max-w-[8rem]">
          Chat with us
        </span>
      </a>
    </aside>
  );
}
