// The server's RSVP_STATUS environment variable is authoritative.
// Keep this set to "coming_soon" until the backend is configured and ready.
export const RSVP_STATUS = "coming_soon" as "coming_soon" | "open" | "closed";

export const PIZZA_OPTIONS = [
  { id: "pizza_1", label: "Pizza option 1 (TBD)" },
  { id: "pizza_2", label: "Pizza option 2 (TBD)" },
  { id: "pizza_3", label: "Pizza option 3 (TBD)" },
];
