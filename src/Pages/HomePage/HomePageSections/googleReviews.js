// Real Google reviews for VitalPaws.
// SOURCE: https://share.google/hthxT0N5smL9uGAba
// Copied verbatim from the public Google page. Reviews truncated by Google's
// "…More" were trimmed to their last complete sentence — not reworded.
// When new reviews come in, add them here and bump REVIEW_COUNT_OVERRIDE.
export const GOOGLE_REVIEWS = [
  { id: "g1", author: "Nal Raj Sharma Seetohul", rating: 5, source: "Google",
    text: "Great place. They've just opened. The staff are very helpful." },
  { id: "g2", author: "Altaaf Auleear", rating: 5, source: "Google",
    text: "Excellent service from the team at VitalPaws Veterinary Clinic. The vet was friendly, professional, and took great care of my dog. The consultation was thorough, and everything was explained clearly." },
  { id: "g3", author: "Parwez Ahmad", rating: 5, source: "Google",
    text: "I had an excellent experience at VitalPaws Veterinary Clinic. The veterinarian was professional, knowledgeable, and genuinely cared about my dog's health. The consultation was thorough, and everything was explained clearly." },
  { id: "g4", author: "Mohammad Juneid Abdur-Rahman", rating: 5, source: "Google",
    text: "Amazing service. Took both of my cats there. Very professional and friendly. They make you feel at ease and explain you clearly. Would highly recommend." },
  { id: "g5", author: "Jeson Bégué", rating: 5, source: "Google",
    text: "Excellent veterinary clinic! The staff is incredibly professional, caring, and welcoming. The facility is very clean. Highly recommended for anyone looking for top-notch care for their pets!" },
  { id: "g6", author: "Yushnamudhoo 19", rating: 5, source: "Google",
    text: "Amazing care from the team at VitalPaws Veterinary Clinic. My pet was vomiting foam and bile, had a hard stomach, a fever, and black stools. They treated him quickly and with so much compassion." },
  { id: "g7", author: "Aftab Alam", rating: 5, source: "Google",
    text: "Amazing care for my dog! I took my dog to this clinic and had a really positive experience. The vets and staff were friendly, patient, and explained everything clearly." },
  { id: "g8", author: "Zuhair Moedine", rating: 5, source: "Google",
    text: "I brought my cat to VitalPaws Veterinary Clinic, and I couldn't be happier with the care we received. The vet was gentle, patient, and handled my cat with so much kindness, which made the whole visit stress-free." },
  { id: "g9", author: "Zakee Khameery", rating: 5, source: "Google",
    text: "I contacted VitalPaws Veterinary Clinic for help with exporting my two cats." },
  { id: "g10", author: "Rajnat Mansi", rating: 5, source: "Google",
    text: "Great veterinary clinic with friendly staff and excellent care for pets." },
  { id: "g11", author: "Viren Tharnvithian", rating: 5, source: "Google",
    text: "Had a very good experience. Staffs are friendly and they explain things clearly." },
  { id: "g12", author: "Ayush R", rating: 5, source: "Google",
    text: "Reasonable price. Excellent service." },
  { id: "g13", author: "Utashna Seegoolam", rating: 5, source: "Google",
    text: "Highly recommended. Friendly and generous services. They came to my place on a Sunday to treat my dog. Am so grateful to them. Thank you a lot. My mom really appreciate your services. Thank you." },
  { id: "g14", author: "Cathryn Gush", rating: 5, source: "Google",
    text: "Dr Karina is a wonderful combination of professionalism and empathy. We felt confident that our dogs were getting the best care." },
  { id: "g15", author: "Hassan Hossen", rating: 5, source: "Google",
    text: "Extremely reliable. Punctual also. Hasnat has been very helpful and also compared to any other veterinary clinic, VitalPaws's services are a lot better and cheaper as well as efficient!" },
  { id: "g16", author: "Goshima Rajnat", rating: 5, source: "Google",
    text: "Very good service.. Highly recommended 👍" },
  { id: "g17", author: "Poniah Pankaj Kumar", rating: 5, source: "Google",
    text: "Very good job they take a good care of my puppy 🐶 thank you very much." },
  { id: "g18", author: "Mookshma Goburdhun", rating: 5, source: "Google",
    text: "A heartfelt thank you to Dr Rajnat for exceptional care given of my cat during his critical time." },
  { id: "g19", author: "Arfa Soydan", rating: 5, source: "Google",
    text: "Great service. My cats were well taken care of. Dr Rajnat is very gentle and professional. Highly recommended." },
  { id: "g20", author: "Suf Yaan", rating: 5, source: "Google",
    text: "Cosy place. Helpful staffs." },
];

// Displayed review count. Fixed number so the strip reads e.g. "20+" regardless
// of how many are curated above; set to null to derive from GOOGLE_REVIEWS.length.
export const REVIEW_COUNT_OVERRIDE = 20;

export const reviewCount = () =>
  REVIEW_COUNT_OVERRIDE ?? GOOGLE_REVIEWS.length;

export const reviewCountLabel = () => `${reviewCount()}+`;
