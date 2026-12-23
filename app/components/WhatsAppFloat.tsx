"use client";

import { usePathname } from "next/navigation";

const WHATSAPP_NUMBER = "250725387999";
const DEFAULT_MESSAGE = "Hello Rumwe360! I would like help with my order.";

export default function WhatsAppFloat() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Rumwe360 on WhatsApp"
      title="Chat on WhatsApp"
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 999,
        width: 56,
        height: 56,
        borderRadius: "50%",
        backgroundColor: "#25D366",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 14px rgba(37, 211, 102, 0.45)",
        textDecoration: "none",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.08) translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 6px 20px rgba(37, 211, 102, 0.55)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1) translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 14px rgba(37, 211, 102, 0.45)";
      }}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.67 8.637 2.67 16c0 2.352.615 4.648 1.782 6.67L2.667 29.333l6.822-1.789A13.27 13.27 0 0 0 16.004 29.333C23.368 29.333 29.337 23.363 29.337 16S23.368 2.667 16.004 2.667zm0 24.21c-2.063 0-4.086-.554-5.854-1.602l-.42-.249-4.048 1.061 1.08-3.946-.273-.434A10.818 10.818 0 0 1 5.146 16c0-5.987 4.871-10.858 10.858-10.858 5.988 0 10.859 4.871 10.859 10.858 0 5.987-4.871 10.877-10.859 10.877zm5.955-8.133c-.326-.163-1.93-.952-2.229-1.061-.299-.109-.516-.163-.734.163-.217.326-.842 1.061-1.032 1.278-.19.218-.38.245-.707.082-.326-.163-1.378-.508-2.625-1.62-.971-.866-1.626-1.935-1.816-2.261-.19-.326-.02-.502.143-.664.147-.146.326-.38.489-.57.163-.19.217-.326.326-.544.109-.217.054-.407-.027-.57-.082-.163-.734-1.768-1.005-2.42-.265-.636-.534-.55-.734-.56l-.625-.011c-.217 0-.57.082-.87.407-.299.326-1.141 1.115-1.141 2.719s1.168 3.153 1.331 3.37c.163.218 2.299 3.51 5.569 4.922.778.336 1.385.537 1.859.687.781.248 1.492.213 2.054.129.627-.094 1.93-.789 2.202-1.551.272-.761.272-1.414.19-1.55-.082-.136-.299-.218-.625-.381z" />
      </svg>
    </a>
  );
}
