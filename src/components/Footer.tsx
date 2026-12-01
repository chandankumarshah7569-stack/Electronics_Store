import React from "react";
import { Category } from "../types/product";

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3v6Z" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

interface FooterProps {
  onSelectCategory: (cat: Category) => void;
  onShowToast: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onShowToast }) => {
  const handlePlaceholderLink = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    onShowToast(`${label} page is a demo placeholder.`);
  };

  return (
    <footer id="support" className="border-t border-zinc-900 bg-[#080809] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="text-xl font-black uppercase tracking-tight text-white">
              VOLT<span className="text-[#ff4d2e]">IX</span>
            </div>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-zinc-500">
              Precision electronics engineered for creators, gamers, and everyday performance.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-zinc-300">Shop</h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              {(["Mobiles", "Computers", "Audio", "Wearables", "Cameras"] as Category[]).map(
                (cat) => (
                  <li key={cat}>
                    <a
                      href="#catalog"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectCategory(cat);
                        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="transition-colors hover:text-[#ff4d2e]"
                    >
                      {cat === "Mobiles" ? "Smartphones" : cat}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-zinc-300">Help</h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              {["Support", "Warranty", "Returns", "Contact"].map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase()}`}
                    onClick={(e) => handlePlaceholderLink(e, item)}
                    className="transition-colors hover:text-[#ff4d2e]"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Follow */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-zinc-300">Follow</h4>
            <div className="mt-4 flex items-center gap-2.5">
              {[
                { name: "Instagram", icon: InstagramIcon },
                { name: "YouTube", icon: YoutubeIcon },
                { name: "Facebook", icon: FacebookIcon },
              ].map(({ name, icon: Icon }) => (
                <a
                  key={name}
                  href={`#${name.toLowerCase()}`}
                  onClick={(e) => handlePlaceholderLink(e, `${name} profile`)}
                  aria-label={`${name} (demo placeholder)`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#141416] text-zinc-400 transition-colors hover:border-[#ff4d2e] hover:text-[#ff4d2e]"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-900 pt-6 text-[11px] text-zinc-500">
          <span>© {new Date().getFullYear()} VOLTIX Demo Storefront. All rights reserved.</span>
          <div className="flex gap-5">
            {["Privacy", "Terms", "Accessibility"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={(e) => handlePlaceholderLink(e, item)}
                className="hover:text-zinc-300"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
