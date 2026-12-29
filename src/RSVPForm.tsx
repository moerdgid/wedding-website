import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RSVPStatus } from "./App";

type Guest = {
  id: number;
  name: string;
  attending: boolean | null;
  pizza: string | null;
  glutenFree: boolean;
  vegan: boolean;
  dietaryNotes: string;
};
type MealOption = { id: string; label: string };
type Invitation = { id: string; label: string; guests: Guest[]; mealOptions: MealOption[] };
type SearchResult = { id: string; label: string; names: string[] };

function guestStatus(guest: Guest, mealOptions: MealOption[]) {
  if (guest.attending === false) return "Not attending";
  if (guest.attending !== true) return "Not answered";
  return mealOptions.some((option) => option.id === guest.pizza)
    ? "Attending"
    : "Choose pizza";
}

function isComplete(guest: Guest, mealOptions: MealOption[]) {
  const state = guestStatus(guest, mealOptions);
  return state === "Attending" || state === "Not attending";
}

const request = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok)
    throw new Error(body?.error || "Something went wrong. Please try again.");
  if (!body) throw new Error("RSVP service is unavailable. Please try again.");
  return body;
};
export default function RSVPForm({ status }: { status: RSVPStatus }) {
  const [name, setName] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeGuestIndex, setActiveGuestIndex] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const guestHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusGuestHeading = useRef(false);

  const activeGuest = invitation?.guests[activeGuestIndex];
  const guestCount = invitation?.guests.length ?? 0;
  const completeCount = invitation
    ? invitation.guests.filter((guest) => isComplete(guest, invitation.mealOptions)).length
    : 0;
  const allComplete = guestCount > 0 && completeCount === guestCount;

  // Move focus to the selected reply card after advancing to the next guest.
  useEffect(() => {
    if (focusGuestHeading.current) {
      const heading = guestHeadingRef.current;
      heading?.focus({ preventScroll: true });
      if (heading && (heading.getBoundingClientRect().top < 90 ||
        heading.getBoundingClientRect().bottom > window.innerHeight)) {
        heading.scrollIntoView({ block: "nearest", behavior: "auto" });
      }
      focusGuestHeading.current = false;
    }
  }, [activeGuestIndex, saved, guestCount]);

  function showGuest(index: number, focusHeading = false) {
    if (loading || !invitation || index < 0 || index >= guestCount) return;
    if (index !== activeGuestIndex) {
      focusGuestHeading.current = focusHeading;
      setActiveGuestIndex(index);
    }
    setError("");
  }

  function backToSearch() {
    setInvitation(null);
    setActiveGuestIndex(0);
    setSaved(false);
    setResults([]);
    setHasSearched(false);
    setError("");
  }

  function nextGuest() {
    if (!invitation || !activeGuest) return;
    if (!isComplete(activeGuest, invitation.mealOptions)) {
      setError(
        activeGuest.attending === null
          ? "Please select whether this guest will attend."
          : "Please choose a pizza preference.",
      );
      return;
    }
    // Move to the next unfinished guest, wrapping around if needed.
    for (let offset = 1; offset < guestCount; offset++) {
      const index = (activeGuestIndex + offset) % guestCount;
      if (!isComplete(invitation.guests[index], invitation.mealOptions)) {
        showGuest(index, true);
        return;
      }
    }
  }

  async function search(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setHasSearched(true);
    setError("");
    setSaved(false);
    setResults([]);
    setInvitation(null);
    if (name.trim().length < 3) {
      setError("Enter your first and last name.");
      return;
    }
    setLoading(true);
    try {
      const data = await request("/api/rsvp/search", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() }),
      });
      setResults(data.results);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  async function choose(id: string) {
    setLoading(true);
    setError("");
    try {
      const data = await request("/api/rsvp/invitation", {
        method: "POST",
        body: JSON.stringify({ id }),
      });
      const nextInvitation: Invitation = data.invitation;
      const firstIncomplete = nextInvitation.guests.findIndex(
        (guest) => !isComplete(guest, nextInvitation.mealOptions),
      );
      setActiveGuestIndex(Math.max(0, firstIncomplete));
      setInvitation(nextInvitation);
      setSaved(false);

      requestAnimationFrame(() => {
        formRef.current?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: "start",
        });
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  function update(id: number, patch: Partial<Guest>) {
    if (loading) return;
    setInvitation(
      (old) =>
        old && {
          ...old,
          guests: old.guests.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        },
    );
    setSaved(false);
    setError("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!invitation) return;
    const incomplete = invitation.guests.findIndex(
      (guest) => !isComplete(guest, invitation.mealOptions),
    );
    if (incomplete !== -1) {
      showGuest(incomplete, true);
      setError("Please complete each guest's response before saving.");
      return;
    }
    if (!allComplete || loading || saved) return;
    setLoading(true);
    setError("");
    try {
      await request("/api/rsvp/respond", {
        method: "POST",
        body: JSON.stringify({
          invitationId: invitation.id,
          guests: invitation.guests.map(
            ({ id, attending, pizza, glutenFree, vegan, dietaryNotes }) => ({
              id,
              attending,
              pizza: attending ? pizza : null,
              glutenFree: attending && glutenFree,
              vegan: attending && vegan,
              dietaryNotes: attending ? dietaryNotes.trim() : null,
            }),
          ),
        }),
      });
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (status === "coming_soon")
    return (
      <div className="status-pill">
        <span /> RSVPs opening soon
      </div>
    );
  if (status === "closed")
    return (
      <div className="status-pill">
        <span /> RSVPs are now closed
      </div>
    );
  return (
    <div className="rsvp-form-wrap" ref={formRef}>
      {!invitation ? (
        <>
          <div className="rsvp-search-heading">
            <h3>Find your invitation</h3>
            <p>Enter your first and last name below.</p>
          </div>
          <form className="rsvp-search" onSubmit={search}>
            <label htmlFor="rsvp-name">Your name</label>
            <div>
              <input
                id="rsvp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First and last name"
                autoComplete="name"
                required
              />
              <button disabled={loading} type="submit">
                {loading ? "Searching..." : "Find invitation ↗"}
              </button>
            </div>
          </form>
          {results.length > 0 && (
            <div className="rsvp-results" aria-live="polite">
              <p>Select your invitation:</p>
              {results.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  disabled={loading}
                  onClick={() => choose(r.id)}
                >
                  <span className="rsvp-result-copy">
                    <strong>{r.label}</strong>
                    <small>{r.names.join(" · ")}</small>
                  </span>
                  <span className="rsvp-result-arrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          )}
          {hasSearched && results.length === 0 && !loading && !error && (
            <p className="rsvp-help">
              If you can't find your name, check the spelling or contact Maggie
              & Gideon.
            </p>
          )}
        </>
      ) : (
        <>
          <div className="rsvp-invitation-heading">
            <div className="rsvp-invitation-top">
              <h3>{invitation.label}</h3>
              <button
                type="button"
                className="rsvp-back"
                disabled={loading}
                onClick={backToSearch}
              >
                ← Back to search
              </button>
            </div>
            {!saved && (
              <p>
                {guestCount > 1
                  ? "Respond for each guest, then save your responses together."
                  : "Select your response below."}
              </p>
            )}
          </div>

          {saved ? (
            <div className="rsvp-success">
              <div role="status">
                <strong>You're all set!</strong>
                <p>Your responses have been saved. Thank you for letting us know!</p>
              </div>
              <ul className="rsvp-confirmation-list">
                {invitation.guests.map((guest) => (
                  <li key={guest.id}>
                    <span>{guest.name}</span>
                    <span>{guest.attending ? "Attending" : "Not attending"}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="rsvp-edit-responses"
                onClick={() => setSaved(false)}
              >
                Edit responses
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              {guestCount === 0 && (
                <p className="rsvp-help">No guests are listed for this invitation. Please contact Maggie & Gideon.</p>
              )}
              {guestCount > 1 && (
                <>
                  <div className="rsvp-guest-progress">
                    <span>Guests</span>
                    <span aria-live="polite">{completeCount} of {guestCount} complete</span>
                  </div>
                  <div
                    className="rsvp-guest-grid"
                    role="group"
                    aria-label="Choose a guest"
                  >
                    {invitation.guests.map((guest, index) => {
                      const response = guestStatus(guest, invitation.mealOptions);
                      return (
                        <button
                          key={guest.id}
                          type="button"
                          className="rsvp-guest-tab"
                          aria-pressed={index === activeGuestIndex}
                          aria-controls="rsvp-active-guest"
                          disabled={loading}
                          onClick={() => showGuest(index)}
                        >
                          <span className="rsvp-tab-name">{guest.name}</span>
                          <small
                            className={isComplete(guest, invitation.mealOptions) ? "rsvp-tab-complete" : ""}
                          >
                            {response}
                          </small>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {activeGuest && (
                <section
                  className="rsvp-guest"
                  id="rsvp-active-guest"
                  aria-labelledby="rsvp-active-guest-name"
                >
                  <h4 id="rsvp-active-guest-name" ref={guestHeadingRef} tabIndex={-1}>
                    {activeGuest.name}
                  </h4>
                  <fieldset disabled={loading}>
                    <legend>Will you attend?</legend>
                    <div className="rsvp-choice-row">
                      <label>
                        <input
                          type="radio"
                          name={`attend-${activeGuest.id}`}
                          checked={activeGuest.attending === true}
                          onChange={() => update(activeGuest.id, { attending: true })}
                        />
                        Attending
                      </label>
                      <label>
                        <input
                          type="radio"
                          name={`attend-${activeGuest.id}`}
                          checked={activeGuest.attending === false}
                          onChange={() =>
                            update(activeGuest.id, {
                              attending: false,
                              pizza: null,
                              glutenFree: false,
                              vegan: false,
                              dietaryNotes: "",
                            })
                          }
                        />
                        Unable to attend
                      </label>
                    </div>
                  </fieldset>

                  {activeGuest.attending === true && (
                    <div className="rsvp-food">
                      <fieldset disabled={loading}>
                        <legend>Pizza preference</legend>
                        <select
                          aria-label="Pizza preference"
                          value={
                            invitation.mealOptions.some((p) => p.id === activeGuest.pizza)
                              ? activeGuest.pizza ?? ""
                              : ""
                          }
                          onChange={(e) =>
                            update(activeGuest.id, { pizza: e.target.value || null })
                          }
                        >
                          <option value="">Choose a pizza</option>
                          {invitation.mealOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </fieldset>
                      <fieldset disabled={loading}>
                        <legend>Dietary restrictions</legend>
                        <div className="rsvp-dietary-choices">
                          <label>
                            <input
                              type="checkbox"
                              checked={activeGuest.glutenFree}
                              onChange={(e) =>
                                update(activeGuest.id, { glutenFree: e.target.checked })
                              }
                            />
                            Gluten-free
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={activeGuest.vegan}
                              onChange={(e) =>
                                update(activeGuest.id, { vegan: e.target.checked })
                              }
                            />
                            Vegan
                          </label>
                        </div>
                      </fieldset>
                      <div className="rsvp-allergies">
                        <label htmlFor={`allergies-${activeGuest.id}`}>
                          Food allergies (optional)
                        </label>
                        <input
                          id={`allergies-${activeGuest.id}`}
                          type="text"
                          value={activeGuest.dietaryNotes}
                          onChange={(e) =>
                            update(activeGuest.id, { dietaryNotes: e.target.value })
                          }
                          placeholder="e.g. Peanuts, dairy"
                          maxLength={150}
                          disabled={loading}
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  )}
                </section>
              )}

              <div className="rsvp-actions">
                {guestCount > 1 && !allComplete && (
                  <button
                    type="button"
                    className="rsvp-next"
                    disabled={loading || !activeGuest || !isComplete(activeGuest, invitation.mealOptions)}
                    onClick={nextGuest}
                  >
                    Next guest →
                  </button>
                )}
                <button
                  type="submit"
                  className="rsvp-primary-action"
                  disabled={loading || !allComplete}
                  aria-describedby={!allComplete ? "rsvp-save-hint" : undefined}
                >
                  {loading ? "Saving..." : guestCount === 1 ? "Save response" : "Save responses"} ↗
                </button>
              </div>
              {!allComplete && guestCount > 0 && (
                <p className="rsvp-save-hint" id="rsvp-save-hint">
                  {guestCount > 1
                    ? "Complete every guest’s response to save."
                    : "Complete your response to save."}
                </p>
              )}
            </form>
          )}
        </>
      )}
      {error && (
        <p className="rsvp-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
