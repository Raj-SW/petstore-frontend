import { FaPaw } from "react-icons/fa";
import "./TrustClaims.css";

// Capability claims — all true today, none carrying an invented figure.
// Set as one typographic line rather than a grid of icon cards: the evenly
// spaced icon+label strip is the house style of generated landing pages, and
// this site's voice is editorial (script accents, paw motifs, polaroids).
const CLAIMS = [
  "Licensed veterinarians",
  "Home visits across Mauritius",
  "Pet relocation, end to end",
  "Secure online booking",
];

const TrustClaims = () => (
  <div className="tc-wrap">
    <p className="tc-line">
      {CLAIMS.map((claim, i) => (
        <span key={claim} className="tc-line-item">
          {i > 0 && <FaPaw className="tc-line-paw" aria-hidden="true" />}
          {claim}
        </span>
      ))}
    </p>
  </div>
);

export default TrustClaims;
