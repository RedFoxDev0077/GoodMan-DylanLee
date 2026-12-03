/*
 * Portfolio data â€” edit freely.
 * Fields:
 *   name, domain     â€“ required
 *   sector           â€“ one of SECTORS keys below (top-level filter pills)
 *   industry         â€“ shown as a tag + "Industry" filter
 *   model            â€“ "E-commerce" | "Service business" | "Organization"
 *   city             â€“ optional; only set when known
 *   featured         â€“ optional; true shows the site first in "Featured" sort
 *   description      â€“ optional; overrides the auto-generated sentence
 */
window.SECTORS = {
  ecommerce:    { label: "E-commerce & Retail Brands", hint: "Online stores selling products direct to customers" },
  home:         { label: "Home Services & Automotive", hint: "Trades, repair, locksmiths and auto businesses that win local leads" },
  professional: { label: "Professional, Finance & Real Estate", hint: "Advisors, brokers, movers and consultants" },
  health:       { label: "Healthcare, Wellness & Education", hint: "Clinics, therapists, vets, schools and community organizations" },
  creative:     { label: "Retail, Food & Creative", hint: "Salons, studios, food, events and construction brands" }
};

window.SITES = [
  // â”€â”€ E-commerce & retail brands â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  { name: "The Hip Gift Shop", domain: "thehip.com", sector: "ecommerce", industry: "Gifts & Retail", model: "E-commerce", featured: true },
  { name: "ECW Press", domain: "ecwpress.com", sector: "ecommerce", industry: "Publishing", model: "E-commerce", featured: true },
  { name: "Greystone Books", domain: "greystonebooks.com", sector: "ecommerce", industry: "Books", model: "E-commerce", featured: true },
  { name: "Sheet Music 2 Print", domain: "sheetmusic2print.com", sector: "ecommerce", industry: "Music Products", model: "E-commerce" },
  { name: "Equal Eats", domain: "equaleats.com", sector: "ecommerce", industry: "Food & Accessibility", model: "E-commerce" },
  { name: "Emmaline Bags", domain: "emmalinebags.com", sector: "ecommerce", industry: "Sewing Supplies", model: "E-commerce" },
  { name: "Minizoo Canada", domain: "minizoocanada.com", sector: "ecommerce", industry: "Gifts & Home", model: "E-commerce" },
  { name: "Cat Convenience", domain: "catconvenience.ca", sector: "ecommerce", industry: "Pet Products", model: "E-commerce" },
  { name: "Balloon Babe MTL", domain: "balloonbabemtl.com", sector: "ecommerce", industry: "Event Products", model: "E-commerce", city: "MontrÃ©al" },
  { name: "Places on Prints", domain: "placesonprints.com", sector: "ecommerce", industry: "Wall Art", model: "E-commerce" },
  { name: "Woodstock & cie", domain: "woodstockcie.com", sector: "ecommerce", industry: "Furniture", model: "E-commerce", featured: true },
  { name: "Artisaire", domain: "artisaire.com", sector: "ecommerce", industry: "Wax Seals & Stationery", model: "E-commerce", featured: true },
  { name: "ThatOneStreet", domain: "thatonestreet.com", sector: "ecommerce", industry: "Apparel", model: "E-commerce" },
  { name: "Broya", domain: "broyaliving.com", sector: "ecommerce", industry: "Lifestyle Products", model: "E-commerce" },
  { name: "Organic Traditions", domain: "organictraditions.com", sector: "ecommerce", industry: "Health Food", model: "E-commerce", featured: true },

  // â”€â”€ Home services & automotive â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  { name: "TrueFix Garage Doors", domain: "truefixgaragedoorsrepair.ca", sector: "home", industry: "Garage Doors", model: "Service business" },
  { name: "Window Craft", domain: "window-craft.ca", sector: "home", industry: "Windows & Doors", model: "Service business" },
  { name: "Fast Repair", domain: "fastrepair.ca", sector: "home", industry: "Appliance Repair", model: "Service business" },
  { name: "Fast Appliance Repair", domain: "fridgerepaircalgary.ca", sector: "home", industry: "Appliance Repair", model: "Service business", city: "Calgary" },
  { name: "Freedom Appliances", domain: "freedomappliances.ca", sector: "home", industry: "Appliance Repair", model: "Service business" },
  { name: "TTS Windows Cleaning", domain: "windowcleaningincalgary.ca", sector: "home", industry: "Cleaning", model: "Service business", city: "Calgary" },
  { name: "Professional Renovation Services", domain: "renovationservicescalgary.ca", sector: "home", industry: "Renovation & Construction", model: "Service business", city: "Calgary", featured: true },
  { name: "CFM Air Equipment", domain: "cfmair.com", sector: "home", industry: "Industrial Equipment", model: "Service business" },
  { name: "Canadian Van Outfitters", domain: "canadianvanoutfitters.ca", sector: "home", industry: "Automotive", model: "Service business" },
  { name: "JDM Engine Supply", domain: "jdmenginesupply.com", sector: "home", industry: "Automotive", model: "Service business" },
  { name: "Rottie Xpress", domain: "rottiex.ca", sector: "home", industry: "Local Services", model: "Service business" },
  { name: "German Automotive", domain: "germanautomotive.ca", sector: "home", industry: "Automotive", model: "Service business" },
  { name: "Knibbe Automotive", domain: "knibbeautomotive.com", sector: "home", industry: "Automotive", model: "Service business" },
  { name: "Best K Locksmith", domain: "bestklocksmith.ca", sector: "home", industry: "Locksmith", model: "Service business" },
  { name: "Urban Locksmith", domain: "urbanlocksmith.ca", sector: "home", industry: "Locksmith", model: "Service business" },
  { name: "Locksmith Services Ottawa", domain: "locksmithservicesottawa.ca", sector: "home", industry: "Locksmith", model: "Service business", city: "Ottawa" },
  { name: "Automotive Locksmith Ottawa", domain: "automotivelocksmithottawa.ca", sector: "home", industry: "Locksmith", model: "Service business", city: "Ottawa" },

  // â”€â”€ Professional services, finance & real estate â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  { name: "Calgary Prime Gold", domain: "goldbuyercalgary.ca", sector: "professional", industry: "Finance & Gold", model: "Service business", city: "Calgary" },
  { name: "VC Movers", domain: "movingcompanycalgary.ca", sector: "professional", industry: "Moving", model: "Service business", city: "Calgary" },
  { name: "SafeImm", domain: "canadaimmigrationservices.org", sector: "professional", industry: "Immigration", model: "Service business" },
  { name: "Glenmore Unicorn Tax Services", domain: "calgaryaccountantservices.ca", sector: "professional", industry: "Accounting & Tax", model: "Service business", city: "Calgary" },
  { name: "Organizing Contessa", domain: "organizingcontessa.ca", sector: "professional", industry: "Home Organizing", model: "Service business" },
  { name: "JEM HR", domain: "jemhr.ca", sector: "professional", industry: "HR Consulting", model: "Service business" },
  { name: "Svetlana Osman, Broker", domain: "exclusivehomegta.com", sector: "professional", industry: "Real Estate", model: "Service business", city: "Toronto (GTA)" },
  { name: "Keith McCuaig", domain: "keithmccuaig.com", sector: "professional", industry: "Professional Services", model: "Service business" },

  // â”€â”€ Healthcare, wellness & education â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  { name: "HeartConnect Psychology", domain: "heartconnectpsychology.com", sector: "health", industry: "Mental Health", model: "Service business" },
  { name: "Calgary Avian & Exotic Pet Clinic", domain: "calgarypetvet.com", sector: "health", industry: "Veterinary", model: "Service business", city: "Calgary", featured: true },
  { name: "Safe Trim Mobile Dog Grooming", domain: "mobiledoggrooming.ca", sector: "health", industry: "Pet Care", model: "Service business" },
  { name: "Tara P Therapy", domain: "taraptherapy.com", sector: "health", industry: "Mental Health", model: "Service business" },
  { name: "Dr Wendy Vet Care", domain: "mobileveterinary.ca", sector: "health", industry: "Veterinary", model: "Service business" },
  { name: "Port Colborne Family Dentistry", domain: "portcolbornefamilydentistry.ca", sector: "health", industry: "Dental", model: "Service business", city: "Port Colborne", featured: true },
  { name: "712 Healing", domain: "712healing.com", sector: "health", industry: "Wellness", model: "Service business" },
  { name: "Kinderhaus Montessori", domain: "kinderhausmontessori.ca", sector: "health", industry: "Education", model: "Organization" },
  { name: "Old Sun Community College", domain: "oldsuncommunitycollege.ca", sector: "health", industry: "Education", model: "Organization" },
  { name: "Siksika Nation", domain: "siksikanation.com", sector: "health", industry: "Community & Government", model: "Organization" },
  { name: "St. John of Shanghai", domain: "russian-orthodox.ca", sector: "health", industry: "Community & Faith", model: "Organization" },

  // â”€â”€ Retail, food, creative & other â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  { name: "Floka Salon", domain: "flokasalon.com", sector: "creative", industry: "Beauty & Salon", model: "Service business" },
  { name: "New Dawn Design Centre", domain: "newdawndesigncentre.ca", sector: "creative", industry: "Interior Design", model: "Service business" },
  { name: "Out of the Woods", domain: "outofthewoods.works", sector: "creative", industry: "Creative", model: "Service business" },
  { name: "Cornflower Blue", domain: "cornflowerblue.ca", sector: "creative", industry: "Retail", model: "Service business" },
  { name: "Fearless Meat", domain: "fearlessmeat1.com", sector: "creative", industry: "Food", model: "E-commerce" },
  { name: "ToolVamp", domain: "toolvamp.com", sector: "creative", industry: "Tools", model: "E-commerce" },
  { name: "Levi Weddings", domain: "leviweddings.ca", sector: "creative", industry: "Weddings & Events", model: "Service business", featured: true },
  { name: "CloseFlow", domain: "closeflow.ca", sector: "creative", industry: "Business Services", model: "Service business" },
  { name: "Weagle Records", domain: "weaglerecords.com", sector: "creative", industry: "Music", model: "Service business" },
  { name: "RecTrail", domain: "rectrail.ca", sector: "creative", industry: "Recreation", model: "Service business" },
  { name: "Calder Contracting", domain: "caldercontracting.ca", sector: "creative", industry: "Renovation & Construction", model: "Service business" },
  { name: "Lakeside Construction", domain: "lakesidecm.ca", sector: "creative", industry: "Renovation & Construction", model: "Service business" }
];
