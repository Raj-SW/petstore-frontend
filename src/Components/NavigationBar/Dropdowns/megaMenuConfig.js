import {
  FaStethoscope, FaTruck, FaSearch, FaThLarge,
  FaPlaneArrival, FaPlaneDeparture, FaClipboardList, FaRoute, FaFileInvoiceDollar,
  FaInfoCircle, FaUsers, FaImages, FaStar, FaCalendarCheck,
  FaPaw, FaCalendarAlt, FaSyringe, FaBoxOpen, FaPlane, FaSyncAlt, FaCog,
} from "react-icons/fa";

import imgVet from "../../../assets/Services Sections Assets/veterinary-service.webp";
import imgBoarding from "../../../assets/Services Sections Assets/boarding-service.webp";
import imgServices1 from "../../../assets/NavigationBarAssets/Services/img1.webp";
import imgServices2 from "../../../assets/NavigationBarAssets/Services/img2.webp";
import imgCommunity1 from "../../../assets/NavigationBarAssets/Community/img1.webp";
import imgCommunity2 from "../../../assets/NavigationBarAssets/Community/img2.webp";
import imgCommunity3 from "../../../assets/NavigationBarAssets/Community/img3.webp";
import imgCatFlying from "../../../assets/ExportImport/catflying.webp";
import imgPetTravel from "../../../assets/PetTravel/pettravel.jpg";
import imgPetFamily from "../../../assets/ServicePageAssets/petFamily.webp";
import imgCatKiss from "../../../assets/ServicePageAssets/catKiss.webp";
import imgVetWithDog from "../../../assets/StatsSection/vet-with-dog.jpg";

// Public Google reviews page — same URL used by the reviews seed.
export const GOOGLE_REVIEWS_URL = "https://share.google/hthxT0N5smL9uGAba";

export const CARE_MENU = [
  { key: "vet", label: "Veterinary Care", desc: "Consultation, Vaccinations and Treatment",
    icon: FaStethoscope, image: imgVet, href: "/appointments?tab=veterinarians" },
  { key: "mobile-vet", label: "Mobile Vet", desc: "Home Visits and Emergency Care",
    icon: FaTruck, image: imgBoarding, action: "mobileVet" },
  { key: "experts", label: "Find Pet Experts", desc: "Discover trusted professionals",
    icon: FaSearch, image: imgServices2, href: "/appointments" },
  { key: "all-care", label: "Explore All Care", desc: "See every service available",
    icon: FaThLarge, image: imgServices1, href: "/services" },
];

export const TRAVEL_MENU = [
  { key: "import", label: "Import a Pet", desc: "Bringing your pet into Mauritius",
    icon: FaPlaneArrival, image: imgCatFlying, href: "/import-export-service#import" },
  { key: "export", label: "Export a Pet", desc: "Taking your pet abroad",
    icon: FaPlaneDeparture, image: imgPetTravel, href: "/import-export-service#export" },
  { key: "requirements", label: "Country Requirements", desc: "Rules for your destination",
    icon: FaClipboardList, image: imgCommunity2, href: "/import-export-service#requirements" },
  { key: "guide", label: "Pet Travel Guide", desc: "Step by step, start to arrival",
    icon: FaRoute, image: imgCommunity3, href: "/import-export-service#guide" },
  { key: "quote", label: "Get a Quote", desc: "Tell us about your trip",
    icon: FaFileInvoiceDollar, image: imgPetFamily, action: "travelQuote" },
];

export const CLINIC_MENU = [
  { key: "about", label: "About VitalPaws", desc: "Our mission and story",
    icon: FaInfoCircle, image: imgPetFamily, href: "/about" },
  { key: "team", label: "Meet Our Team", desc: "The people behind VitalPaws",
    icon: FaUsers, image: imgVetWithDog, href: "/about#team" },
  { key: "facilities", label: "Our Facilities", desc: "A look around our clinic",
    icon: FaImages, image: imgCommunity1, href: "/gallery" },
  { key: "reviews", label: "Google Reviews", desc: "What our clients say",
    icon: FaStar, image: imgCatKiss, href: GOOGLE_REVIEWS_URL, external: true },
  { key: "book", label: "Book Appointment", desc: "Reserve a consultation",
    icon: FaCalendarCheck, image: imgVet, action: "booking" },
];

// Utility menu for signed-in users — no imagery (renders as a plain list).
export const ACCOUNT_MENU = [
  { key: "pets", label: "My Pets", desc: "Your pets and their records",
    icon: FaPaw, href: "/profile#pets" },
  { key: "appointments", label: "Appointments", desc: "Your bookings",
    icon: FaCalendarAlt, comingSoon: true },
  { key: "vaccinations", label: "Vaccinations", desc: "Vaccine history and reminders",
    icon: FaSyringe, comingSoon: true },
  { key: "orders", label: "Orders", desc: "Track your purchases",
    icon: FaBoxOpen, href: "/my-orders" },
  { key: "travel-applications", label: "Pet Travel Applications", desc: "Your relocation requests",
    icon: FaPlane, comingSoon: true },
  { key: "subscriptions", label: "Subscriptions", desc: "Manage recurring orders",
    icon: FaSyncAlt, href: "/my-subscriptions" },
  { key: "settings", label: "Settings", desc: "Profile and account details",
    icon: FaCog, href: "/profile#settings" },
];
