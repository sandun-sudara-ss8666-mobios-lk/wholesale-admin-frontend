/**
 * Defaults & Assets for Promotion Popup Manager
 */

// Beautiful SVG data-URI for default Spin & Win Promo Banner (inspired by the user reference image)
export const DEFAULT_BANNER_IMAGE_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="100%" height="100%">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="%23FFF5E6"/>
      <stop offset="60%" stop-color="%23FFE3B3"/>
      <stop offset="100%" stop-color="%23FFD285"/>
    </radialGradient>
    <radialGradient id="wheelGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="%23FF2A6D"/>
      <stop offset="70%" stop-color="%23D81159"/>
      <stop offset="100%" stop-color="%238F0032"/>
    </radialGradient>
    <radialGradient id="goldCenter" cx="40%" cy="40%" r="60%">
      <stop offset="0%" stop-color="%23FFF6B7"/>
      <stop offset="50%" stop-color="%23F6416C"/>
      <stop offset="100%" stop-color="%238F0032"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="15" stdDeviation="15" flood-color="%23000" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="600" height="700" fill="url(%23bg)"/>

  <!-- Decorative Tropical Botanicals -->
  <g opacity="0.85">
    <path d="M-20,0 C60,40 100,120 40,180 C-10,120 -60,60 -20,0 Z" fill="%232E7D32"/>
    <path d="M0,0 C80,20 120,80 80,140 C30,90 0,40 0,0 Z" fill="%234CAF50"/>
    <path d="M620,0 C540,40 500,120 560,180 C610,120 660,60 620,0 Z" fill="%232E7D32"/>
    <path d="M600,0 C520,20 480,80 520,140 C570,90 600,40 600,0 Z" fill="%234CAF50"/>
    <!-- Tropical Hibiscus Flowers -->
    <circle cx="60" cy="50" r="30" fill="%23E91E63"/>
    <circle cx="60" cy="50" r="10" fill="%23FFEB3B"/>
    <circle cx="540" cy="50" r="30" fill="%23E91E63"/>
    <circle cx="540" cy="50" r="10" fill="%23FFEB3B"/>
    <circle cx="40" cy="650" r="35" fill="%23FF5722"/>
    <circle cx="560" cy="650" r="35" fill="%23FF5722"/>
  </g>

  <!-- Title Badge -->
  <text x="300" y="110" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="44" fill="%238F0032" text-anchor="middle" letter-spacing="4">SPIN &amp; WIN</text>
  <text x="300" y="145" font-family="'Segoe UI', Roboto, sans-serif" font-weight="600" font-size="18" fill="%23BF360C" text-anchor="middle" letter-spacing="2">LUCKY WHEEL OF OFFERS</text>

  <!-- Spin Wheel Container with Shadow -->
  <g transform="translate(300, 420)" filter="url(%23shadow)">
    <!-- Wheel Outer Ring -->
    <circle cx="0" cy="0" r="225" fill="%23FFF" stroke="%23BF360C" stroke-width="8"/>
    <circle cx="0" cy="0" r="215" fill="url(%23wheelGrad)"/>

    <!-- Wheel Divider Lines -->
    <line x1="-215" y1="0" x2="215" y2="0" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="0" y1="-215" x2="0" y2="215" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="-152" y1="-152" x2="152" y2="152" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="-152" y1="152" x2="152" y2="-152" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>

    <!-- Wheel Section Labels -->
    <!-- Top-Right -->
    <g transform="rotate(22.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">Rs. 2,000</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">OFF</text>
    </g>
    <!-- Right -->
    <g transform="rotate(67.5)">
      <text x="120" y="-20" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">TRY AGAIN</text>
    </g>
    <!-- Bottom-Right -->
    <g transform="rotate(112.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">10% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">SITEWIDE</text>
    </g>
    <!-- Bottom-Left -->
    <g transform="rotate(157.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">Rs. 1,000</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">OFF</text>
    </g>
    <!-- Left -->
    <g transform="rotate(202.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">FREE</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">GIFT</text>
    </g>
    <!-- Top-Left -->
    <g transform="rotate(247.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">40% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">VIP PASS</text>
    </g>
    <!-- Top -->
    <g transform="rotate(292.5)">
      <text x="120" y="-20" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">TRY AGAIN</text>
    </g>
    <!-- Top-Mid -->
    <g transform="rotate(337.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">25% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">ALL ITEMS</text>
    </g>

    <!-- Center Hub Decoration -->
    <circle cx="0" cy="0" r="55" fill="url(%23goldCenter)" stroke="%23FFF" stroke-width="4"/>
    <circle cx="0" cy="0" r="30" fill="%23FFF" opacity="0.4"/>
    <!-- Center Spin Icon -->
    <path d="M-8,-10 L8,-10 L10,8 L-10,8 Z" fill="%23FFF"/>
    <circle cx="0" cy="0" r="10" fill="%23FFF"/>

    <!-- Pointer Arrow -->
    <polygon points="0,-235 -20,-190 20,-190" fill="%23D81159" stroke="%23FFF" stroke-width="3"/>
  </g>
</svg>`;

// Default Floating Trigger Icon SVG (Glowing promo gift badge with discount symbol)
export const DEFAULT_FLOATING_ICON_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <defs>
    <radialGradient id="giftBg" cx="40%" cy="30%" r="70%">
      <stop offset="0%" stop-color="%23FF5E3A"/>
      <stop offset="100%" stop-color="%23FF2A68"/>
    </radialGradient>
    <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="%23FFE082"/>
      <stop offset="50%" stop-color="%23FFD54F"/>
      <stop offset="100%" stop-color="%23FFA000"/>
    </linearGradient>
    <filter id="floatShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="%23FF2A68" flood-opacity="0.45"/>
    </filter>
  </defs>

  <circle cx="50" cy="50" r="46" fill="url(%23giftBg)" filter="url(%23floatShadow)" stroke="%23FFFFFF" stroke-width="3"/>

  <!-- Gift Box Graphic -->
  <g transform="translate(23, 23)">
    <!-- Box Body -->
    <rect x="6" y="20" width="42" height="30" rx="3" fill="%23FFFFFF"/>
    <!-- Box Lid -->
    <rect x="3" y="14" width="48" height="9" rx="2" fill="%23FFFFFF"/>
    <!-- Vertical Ribbon -->
    <rect x="23" y="14" width="8" height="36" fill="url(%23goldRibbon)"/>
    <!-- Horizontal Ribbon -->
    <rect x="6" y="31" width="42" height="7" fill="url(%23goldRibbon)"/>
    <!-- Bow Loops -->
    <path d="M22,14 C15,5 10,8 18,14 Z" fill="url(%23goldRibbon)"/>
    <path d="M32,14 C39,5 44,8 36,14 Z" fill="url(%23goldRibbon)"/>
    <circle cx="27" cy="14" r="3.5" fill="%23FF8F00"/>
  </g>

  <!-- Sparkles -->
  <polygon points="18,22 20,26 24,28 20,30 18,34 16,30 12,28 16,26" fill="%23FFF9C4"/>
  <polygon points="80,24 81.5,27 84.5,28.5 81.5,30 80,33 78.5,30 75.5,28.5 78.5,27" fill="%23FFF9C4"/>
  <polygon points="76,72 78,75 81,76.5 78,78 76,81 74,78 71,76.5 74,75" fill="%23FFF9C4"/>

  <!-- Badge Percentage Text -->
  <rect x="52" y="58" width="38" height="20" rx="10" fill="%23FFEB3B" stroke="%23D81159" stroke-width="2"/>
  <text x="71" y="73" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="12" fill="%23D81159" text-anchor="middle">%25</text>
</svg>`;

export const createDefaultPromotionConfig = () => ({
    layout: "image_left", // "image_left" | "image_right" | "form_only"
    bannerImage: {
        file: null,
        preview: DEFAULT_BANNER_IMAGE_SVG,
        url: "",
        name: "spin_win_banner.svg",
    },
    floatingIcon: {
        file: null,
        preview: DEFAULT_FLOATING_ICON_SVG,
        url: "",
        name: "promo_badge.svg",
        position: "bottom-right", // "bottom-right" | "bottom-left"
    },
    content: {
        offerTitle: "Ladies Week is Here!",
        offerDescription:
            "Spin the wheel & unlock your exclusive discount — up to 40% OFF! on Ladies Products.",
        namePlaceholder: "Enter your name",
        contactMethod: "phone", // "phone" | "email"
        defaultCountry: "lk", // Sri Lanka (+94)
        ctaButtonText: "Spin Now",
        disclaimerText:
            "By entering, you agree to receive updates and offers from our store.",
    },
    isActive: true,
});

export const POPULAR_COUNTRIES = [
    { code: "lk", name: "Sri Lanka", dialCode: "+94", flag: "🇱🇰" },
    { code: "us", name: "United States", dialCode: "+1", flag: "🇺🇸" },
    { code: "gb", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧" },
    { code: "in", name: "India", dialCode: "+91", flag: "🇮🇳" },
    { code: "au", name: "Australia", dialCode: "+61", flag: "🇦🇺" },
    { code: "ae", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪" },
    { code: "ca", name: "Canada", dialCode: "+1", flag: "🇨🇦" },
    { code: "sg", name: "Singapore", dialCode: "+65", flag: "🇸🇬" },
    { code: "my", name: "Malaysia", dialCode: "+60", flag: "🇲🇾" },
];
