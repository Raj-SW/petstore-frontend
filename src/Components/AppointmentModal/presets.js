import {
  FaHome,
  FaSyringe,
  FaStethoscope,
  FaDog,
  FaSuitcaseRolling,
  FaAmbulance,
} from "react-icons/fa";

// Reason lists mirror the backend enums in
// backend/src/models/serviceRequestCommon.js — keep them in sync or the API
// rejects the submission.
export const APPOINTMENT_REASONS = [
  "Routine Check-up",
  "Vaccination",
  "Emergency",
  "Skin Problem",
  "Digestive Problem",
  "Injury",
  "Behaviour",
  "Follow-up",
  "Other",
];

export const MOBILE_VET_REASONS = [
  "Home Visit",
  "Vaccination",
  "Sick Pet",
  "Elderly Pet Care",
  "Cannot Travel to Clinic",
  "Urgent Care",
  "Other",
];

const PET_TYPES = ["Dog", "Cat", "Other"];
const CONSULTATION_DAYS = ["Monday", "Wednesday", "Thursday", "Saturday"];

const ownerFields = [
  { key: "ownerName", label: "Owner's Name", type: "text", placeholder: "Enter your full name", required: true },
  { key: "phone", label: "Phone Number", type: "tel", placeholder: "+230 5 123 4567", required: true },
];

export const BOOKING_PRESET = {
  kind: "appointments",
  title: "Book an Appointment",
  intro: "We're excited to care for your pet.",
  steps: [
    {
      label: "Why VitalPaws",
      blocks: [
        {
          type: "checks",
          heading: "Why book with VitalPaws?",
          items: [
            "Experienced veterinary care",
            "Calm, pet-friendly environment",
            "Personalised treatment plans",
            "Follow-up support",
          ],
          rating: "Trusted by pet owners",
        },
        {
          type: "hours",
          heading: "Our consultation hours",
          items: CONSULTATION_DAYS.map((d) => `${d} — 4:30 PM – 6:00 PM`),
        },
        {
          type: "note",
          heading: "Don't see a suitable time?",
          text: "Home visits and special appointments may be available. Contact us directly.",
        },
      ],
    },
    {
      label: "Your details",
      // Owner details first — if the visitor drops off later we still have a
      // way to reach them.
      fields: ownerFields,
    },
    {
      label: "The visit",
      fields: [
        { key: "petName", label: "Pet's Name", type: "text", placeholder: "e.g. Bella", required: true },
        { key: "petType", label: "Pet Type", type: "select", options: PET_TYPES, placeholder: "Select pet type", required: true },
        { key: "reason", label: "What does your pet need?", type: "select", options: APPOINTMENT_REASONS, placeholder: "Select reason", required: true },
        { key: "preferredDay", label: "Preferred Day", type: "select", options: CONSULTATION_DAYS, placeholder: "Select preferred day", half: true },
        { key: "preferredTime", label: "Preferred Time", type: "time", half: true },
      ],
    },
  ],
  buildMessage: (v) =>
    `Hello VitalPaws 🐾\nI would like to book an appointment.\n• Owner's Name: ${v.ownerName || ""}\n• Phone: ${v.phone || ""}\n• Pet's Name: ${v.petName || ""}\n• Pet Type: ${v.petType || ""}\n• Reason for Visit: ${v.reason || ""}\n• Preferred Day: ${v.preferredDay || ""}\n• Preferred Time: ${v.preferredTime || ""}\nThank you.`,
  submitLabel: "Request Appointment",
  secondary: { type: "clinic" },
  footnote: "We usually reply within a few minutes during business hours.",
  success: {
    title: "Request Received!",
    subtitle: "Our team has received your appointment request.",
    heading: "What happens next",
    lines: [
      "We will review your request.",
      "A team member will contact you to confirm.",
      "Estimated response: 15–30 minutes during business hours.",
    ],
    actions: ["whatsapp", "call", "directions"],
  },
};

export const MOBILE_VET_PRESET = {
  kind: "mobile-vet",
  title: "We Come To You.",
  intro: "Professional veterinary care in the comfort of your home.",
  steps: [
    {
      // No label — the intro screen sits outside the "Step N of 2" count.
      blocks: [
        // Drop a vet-and-van photo at assets/MobileVet/we-come-to-you.webp and
        // import it here; the block renders only when src is set.
        { type: "image", src: null, alt: "VitalPaws veterinarian at a home visit" },
        {
          type: "cards",
          heading: "Our mobile vet can help",
          items: [
            { icon: FaHome, title: "Home Visits", text: "Care in the comfort of your home" },
            { icon: FaSyringe, title: "Vaccinations", text: "Essential vaccines for a healthy pet" },
            { icon: FaStethoscope, title: "Sick Pets", text: "For pets that are unwell" },
            { icon: FaDog, title: "Elderly Pets", text: "Special care for senior companions" },
            { icon: FaSuitcaseRolling, title: "Cannot Travel", text: "For pets unable to visit the clinic" },
            { icon: FaAmbulance, title: "Urgent Care", text: "Immediate care when you need it most" },
          ],
        },
        {
          type: "coverage",
          heading: "Our coverage",
          text: "Island-wide available through our veterinary network — North, Central, West, South and East.",
        },
        {
          type: "emergency",
          heading: "Need immediate help?",
          text: "Call us now for urgent assistance (subject to veterinarian availability).",
        },
        {
          type: "checks",
          heading: "Why pet parents trust VitalPaws",
          items: ["Licensed Veterinarians", "Compassionate Care", "Safe & Reliable"],
          inline: true,
        },
      ],
    },
    {
      label: "Tell us about your pet",
      hint: "This helps us prepare the best care for your pet.",
      fields: [
        { key: "petName", label: "Pet's Name", type: "text", placeholder: "e.g. Bella", required: true },
        { key: "petType", label: "Pet Type", type: "select", options: PET_TYPES, placeholder: "Select pet type", required: true },
        { key: "breed", label: "Breed (Optional)", type: "text", placeholder: "e.g. Golden Retriever" },
        { key: "age", label: "Age (Optional)", type: "text", placeholder: "e.g. 3 years", half: true },
        { key: "weight", label: "Weight (Optional)", type: "text", placeholder: "e.g. 15 kg", half: true },
        { key: "reason", label: "What does your pet need?", type: "select", options: MOBILE_VET_REASONS, placeholder: "Select reason", required: true },
        { key: "photo", label: "Upload a Photo (Optional)", type: "file" },
      ],
      blocks: [{ type: "secure", text: "Your information is safe and secure." }],
    },
    {
      label: "Tell us where and when",
      hint: "So we can reach you at the right time.",
      fields: [
        ...ownerFields,
        { key: "address", label: "Location / Address", type: "location", placeholder: "Enter address / area", required: true },
        { key: "preferredDate", label: "Preferred Date", type: "date", half: true },
        { key: "preferredTime", label: "Preferred Time", type: "time", half: true },
        { key: "additionalNotes", label: "Additional Notes (Optional)", type: "textarea", placeholder: "Any special instructions for our vet?" },
        { key: "isEmergency", label: "Is this an emergency?", type: "emergency", hint: "For emergencies, please call us directly." },
      ],
    },
  ],
  buildMessage: (v) =>
    `Hello VitalPaws 🐾\nI would like to request a mobile veterinary visit.\n• Pet: ${v.petName || ""} (${v.petType || ""})\n• Reason: ${v.reason || ""}\n• Owner: ${v.ownerName || ""}\n• Phone: ${v.phone || ""}\n• Location: ${v.address || ""}\n• Preferred: ${v.preferredDate || ""} ${v.preferredTime || ""}\n• Emergency: ${v.isEmergency ? "Yes" : "No"}`,
  submitLabel: "Request Mobile Visit",
  startLabel: "Continue",
  secondary: { type: "call" },
  footnote: "We usually reply within 15–30 minutes during business hours.",
  success: {
    title: "Request Received!",
    subtitle: "Our veterinarian has received your request.",
    heading: "What happens next",
    lines: [
      "We will review your request.",
      "A veterinarian will contact you on WhatsApp to confirm.",
      "We will confirm the time of arrival and any special instructions.",
      "Estimated response: 15–30 minutes during business hours.",
    ],
    actions: ["whatsapp", "call", "directions"],
  },
};

// Pet travel stays a single-screen WhatsApp handoff — relocation enquiries are
// a conversation, not a bookable slot, so there is nothing to persist.
export const TRAVEL_PRESET = {
  kind: null,
  title: "Book a Relocation Consultation",
  intro: "Tell us where your pet is travelling and we'll guide you through every requirement.",
  steps: [
    {
      fields: [
        { key: "petName", label: "Pet Name", type: "text" },
        { key: "petType", label: "Pet Type", type: "select", options: PET_TYPES },
        { key: "destination", label: "Destination Country", type: "text" },
        { key: "month", label: "Travel Month", type: "text", placeholder: "e.g. March" },
      ],
    },
  ],
  buildMessage: (v) =>
    `Hello VitalPaws 🐾\nI would like to plan pet travel.\nPet Name: ${v.petName || ""}\nPet Type: ${v.petType || ""}\nDestination: ${v.destination || ""}\nTravel Month: ${v.month || ""}\nThank you.`,
  submitLabel: "Continue with WhatsApp",
  secondary: { type: "clinic" },
};
