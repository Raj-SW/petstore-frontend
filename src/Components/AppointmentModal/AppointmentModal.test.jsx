import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("framer-motion", async () => {
  const React = await import("react");
  const FRAMER_PROPS = new Set([
    "initial", "animate", "exit", "transition", "whileInView", "whileHover",
    "whileTap", "viewport", "layoutId", "layout", "variants",
  ]);
  // Cached per tag — returning a fresh component type on every property access
  // makes React remount the subtree on each re-render, which silently drops
  // focus and refs.
  const cache = new Map();
  const motion = new Proxy({}, {
    get: (_t, tag) => {
      if (!cache.has(tag)) {
        cache.set(tag, React.forwardRef(({ children, ...props }, ref) => {
          const rest = {};
          for (const k of Object.keys(props)) if (!FRAMER_PROPS.has(k)) rest[k] = props[k];
          return React.createElement(tag, { ref, ...rest }, children);
        }));
      }
      return cache.get(tag);
    },
  });
  return {
    motion,
    AnimatePresence: ({ children }) => children,
    useReducedMotion: () => false,
  };
});

const submitAppointment = vi.fn();
const submitMobileVet = vi.fn();
vi.mock("../../Services/api/serviceRequestsApi", () => ({
  default: {
    submitAppointment: (...a) => submitAppointment(...a),
    submitMobileVet: (...a) => submitMobileVet(...a),
  },
}));

import AppointmentModal, {
  normaliseMuPhone,
  BOOKING_PRESET,
  MOBILE_VET_PRESET,
  TRAVEL_PRESET,
} from "./AppointmentModal";

const openBooking = () =>
  render(<AppointmentModal open onClose={() => {}} preset={BOOKING_PRESET} />);

const clickContinue = () =>
  fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

// Fills step 2 (owner) and step 3 (visit) and lands on the submit button.
const fillBooking = () => {
  clickContinue();
  fireEvent.change(screen.getByLabelText(/Owner's Name/), { target: { value: "Raj" } });
  fireEvent.change(screen.getByLabelText(/Phone Number/), { target: { value: "57580480" } });
  clickContinue();
  fireEvent.change(screen.getByLabelText(/Pet's Name/), { target: { value: "Rex" } });
  fireEvent.change(screen.getByLabelText(/Pet Type/), { target: { value: "Dog" } });
  fireEvent.change(screen.getByLabelText(/What does your pet need/), {
    target: { value: "Vaccination" },
  });
};

beforeEach(() => {
  submitAppointment.mockReset().mockResolvedValue({ success: true });
  submitMobileVet.mockReset().mockResolvedValue({ success: true });
});

describe("AppointmentModal (booking preset)", () => {
  it("opens on the trust step with the progress bar", () => {
    openBooking();
    expect(screen.getByText("Book an Appointment")).toBeInTheDocument();
    expect(screen.getByText("Why book with VitalPaws?")).toBeInTheDocument();
    // Consultation hours were removed from this step.
    expect(screen.queryByText(/4:30 PM/)).not.toBeInTheDocument();
    expect(screen.getByText(/Step 1 of 3/)).toBeInTheDocument();
  });

  it("blocks Continue until required fields are filled", () => {
    openBooking();
    clickContinue(); // trust step has no fields — always passes
    clickContinue(); // owner step is empty
    expect(screen.getByRole("alert")).toHaveTextContent(/Owner's Name is required/);
    expect(screen.getByText(/Step 2 of 3/)).toBeInTheDocument();
  });

  it("walks back a step without losing what was typed", () => {
    openBooking();
    clickContinue();
    fireEvent.change(screen.getByLabelText(/Owner's Name/), { target: { value: "Raj" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/), { target: { value: "57580480" } });
    clickContinue();
    fireEvent.click(screen.getByRole("button", { name: /Back/i }));
    expect(screen.getByLabelText(/Owner's Name/)).toHaveValue("Raj");
  });

  it("posts the appointment and shows the success screen", async () => {
    openBooking();
    fillBooking();
    fireEvent.click(screen.getByRole("button", { name: /Request Appointment/i }));

    await waitFor(() => expect(submitAppointment).toHaveBeenCalledTimes(1));
    expect(submitAppointment).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerName: "Raj",
        phone: "+23057580480",
        petName: "Rex",
        petType: "Dog",
        reason: "Vaccination",
      })
    );
    expect(await screen.findByText("Request Received!")).toBeInTheDocument();
    const wa = screen.getByRole("link", { name: /Chat on WhatsApp/i });
    expect(decodeURIComponent(wa.getAttribute("href"))).toContain("Pet's Name: Rex");
  });

  it("surfaces a server error and stays on the form", async () => {
    submitAppointment.mockRejectedValue({ response: { data: { message: "Phone is invalid" } } });
    openBooking();
    fillBooking();
    fireEvent.click(screen.getByRole("button", { name: /Request Appointment/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Phone is invalid");
    expect(screen.queryByText("Request Received!")).toBeNull();
  });
});

describe("AppointmentModal (mobile vet preset)", () => {
  const openMobileVet = () =>
    render(<AppointmentModal open onClose={() => {}} preset={MOBILE_VET_PRESET} />);

  it("opens on the unnumbered intro screen with service cards", () => {
    openMobileVet();
    expect(screen.getByText("We Come To You.")).toBeInTheDocument();
    expect(screen.getByText("Home Visits")).toBeInTheDocument();
    expect(screen.getByText(/Need immediate help/i)).toBeInTheDocument();
    // The intro sits outside the "Step N of 2" count.
    expect(screen.queryByText(/Step \d of/)).toBeNull();
  });

  it("numbers only the two form steps", () => {
    openMobileVet();
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));
    expect(screen.getByText(/Step 1 of 2/)).toBeInTheDocument();
  });

  it("records the emergency answer", async () => {
    openMobileVet();
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));
    fireEvent.change(screen.getByLabelText(/Pet's Name/), { target: { value: "Max" } });
    fireEvent.change(screen.getByLabelText(/Pet Type/), { target: { value: "Dog" } });
    fireEvent.change(screen.getByLabelText(/What does your pet need/), {
      target: { value: "Sick Pet" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    fireEvent.change(screen.getByLabelText(/Owner's Name/), { target: { value: "Sarah" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/), { target: { value: "57580480" } });
    fireEvent.change(screen.getByLabelText(/Location \/ Address/), {
      target: { value: "Curepipe" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    fireEvent.click(screen.getByRole("button", { name: /Request Mobile Visit/i }));

    await waitFor(() => expect(submitMobileVet).toHaveBeenCalledTimes(1));
    expect(submitMobileVet).toHaveBeenCalledWith(
      expect.objectContaining({ isEmergency: true, address: "Curepipe", petName: "Max" })
    );
  });
});

describe("AppointmentModal (travel preset)", () => {
  it("stays a single-screen WhatsApp handoff and never calls the API", () => {
    render(<AppointmentModal open onClose={() => {}} preset={TRAVEL_PRESET} />);
    fireEvent.change(screen.getByLabelText(/Pet Name/), { target: { value: "Rex" } });
    const link = screen.getByRole("link", { name: /Continue with WhatsApp/i });
    const href = decodeURIComponent(link.getAttribute("href"));
    expect(href).toContain("wa.me/23057580480");
    expect(href).toContain("Pet Name: Rex");
    expect(screen.queryByText(/Step \d of/)).toBeNull();
    expect(submitAppointment).not.toHaveBeenCalled();
  });
});

describe("AppointmentModal (shell)", () => {
  it("renders nothing when closed and closes on Escape", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <AppointmentModal open={false} onClose={onClose} preset={BOOKING_PRESET} />
    );
    expect(screen.queryByText("Book an Appointment")).toBeNull();
    rerender(<AppointmentModal open onClose={onClose} preset={BOOKING_PRESET} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("moves focus into the dialog on open", async () => {
    openBooking();
    await waitFor(() => {
      expect(document.activeElement?.closest('[role="dialog"]')).not.toBeNull();
    });
  });

  it("resets to the first step when reopened", () => {
    const { rerender } = render(
      <AppointmentModal open onClose={() => {}} preset={BOOKING_PRESET} />
    );
    clickContinue();
    expect(screen.getByText(/Step 2 of 3/)).toBeInTheDocument();
    rerender(<AppointmentModal open={false} onClose={() => {}} preset={BOOKING_PRESET} />);
    rerender(<AppointmentModal open onClose={() => {}} preset={BOOKING_PRESET} />);
    expect(screen.getByText(/Step 1 of 3/)).toBeInTheDocument();
  });
});

describe("normaliseMuPhone", () => {
  it("accepts a Mauritius number however the country code is written", () => {
    for (const input of ["+230 5758 0480", "00230 57580480", "230-5758-0480", "57580480", "5758 0480"]) {
      expect(normaliseMuPhone(input)).toBe("+23057580480");
    }
  });

  it("rejects anything that is not 8 national digits", () => {
    for (const bad of ["", "12345", "575804801", "+33 6 12 34 56 78", "abcdefgh", "+1 415 555 0100"]) {
      expect(normaliseMuPhone(bad)).toBeNull();
    }
  });
});
