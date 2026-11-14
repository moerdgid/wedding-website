import { useRef, useState, type FormEvent } from "react";
import type { RSVPStatus } from "./App";
import { PIZZA_OPTIONS } from "./rsvpConfig";

type Guest = {
  id: number;
  name: string;
  attending: boolean | null;
  pizza: string | null;
  glutenFree: boolean;
  vegan: boolean;
};
type Invitation = { id: number; label: string; guests: Guest[] };
type SearchResult = { id: number; label: string; names: string[] };
const request = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = await res.json();
  if (!res.ok)
    throw new Error(body.error || "Something went wrong. Please try again.");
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
  const formRef = useRef<HTMLDivElement>(null);

  async function search(event: FormEvent) {
    event.preventDefault();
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
      const data = await request(
        `/api/rsvp/search?name=${encodeURIComponent(name.trim())}`,
      );
      setResults(data.results);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  async function choose(id: number) {
    setLoading(true);
    setError("");
    try {
      const data = await request(`/api/rsvp/invitation?id=${id}`);
      setInvitation(data.invitation);

      requestAnimationFrame(() => {
        formRef.current?.scrollIntoView({
          behavior: "smooth",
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
    setInvitation(
      (old) =>
        old && {
          ...old,
          guests: old.guests.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        },
    );
    setSaved(false);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!invitation) return;
    if (invitation.guests.some((g) => g.attending === null)) {
      setError("Please respond for each guest.");
      return;
    }
    if (invitation.guests.some((g) => g.attending && !g.pizza)) {
      setError("Please choose a pizza preference for each attending guest.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await request("/api/rsvp/respond", {
        method: "POST",
        body: JSON.stringify({
          invitationId: invitation.id,
          guests: invitation.guests.map(
            ({ id, attending, pizza, glutenFree, vegan }) => ({
              id,
              attending,
              pizza: attending ? pizza : null,
              glutenFree: attending && glutenFree,
              vegan: attending && vegan,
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
          <h3>Find your invitation</h3>
          <p>Enter your first and last name to find your invitation.</p>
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
                Find invitation ↗
              </button>
            </div>
          </form>
          {results.length > 0 && (
            <div className="rsvp-results">
              <p>Select your invitation:</p>
              {results.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  disabled={loading}
                  onClick={() => choose(r.id)}
                >
                  <strong>{r.label}</strong>
                  <small>{r.names.join(" · ")}</small>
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
            <p className="eyebrow">YOUR INVITATION</p>
            <h3>{invitation.label}</h3>
            <p>
              Please confirm the response for each person below. You can update
              your answers anytime before RSVPs close.
            </p>
          </div>
          <form onSubmit={submit}>
            {invitation.guests.map((guest, index) => (
              <div className="rsvp-guest" key={guest.id}>
                <div className="rsvp-guest-title">
                  <h4>{guest.name}</h4>
                  <span>GUEST {String(index + 1).padStart(2, "0")}</span>
                </div>
                <fieldset>
                  <legend>RSVP for {guest.name.split(" ")[0]}</legend>
                  <div className="rsvp-choice-row">
                    <label>
                      <input
                        type="radio"
                        name={`attend-${guest.id}`}
                        checked={guest.attending === true}
                        onChange={() => update(guest.id, { attending: true })}
                      />{" "}
                      Attending
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`attend-${guest.id}`}
                        checked={guest.attending === false}
                        onChange={() =>
                          update(guest.id, {
                            attending: false,
                            pizza: null,
                            glutenFree: false,
                            vegan: false,
                          })
                        }
                      />{" "}
                      Unable to attend
                    </label>
                  </div>
                </fieldset>
                {guest.attending && (
                  <div className="rsvp-food">
                    <fieldset>
                      <legend>Pizza preference</legend>
                      <p className="rsvp-field-hint">
                        Menu to be finalized. Choices can be updated before
                        RSVPs close.
                      </p>
                      <div className="rsvp-pizza-choices">
                        {PIZZA_OPTIONS.map((p) => (
                          <label key={p.id}>
                            <input
                              type="radio"
                              name={`pizza-${guest.id}`}
                              checked={guest.pizza === p.id}
                              onChange={() => update(guest.id, { pizza: p.id })}
                            />{" "}
                            {p.label}
                          </label>
                        ))}
                        <label>
                          <input
                            type="radio"
                            name={`pizza-${guest.id}`}
                            checked={guest.pizza === "no_preference"}
                            onChange={() =>
                              update(guest.id, { pizza: "no_preference" })
                            }
                          />{" "}
                          No preference
                        </label>
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>Dietary restrictions</legend>
                      <div className="rsvp-choice-row">
                        <label>
                          <input
                            type="checkbox"
                            checked={guest.glutenFree}
                            onChange={(e) =>
                              update(guest.id, { glutenFree: e.target.checked })
                            }
                          />{" "}
                          Gluten-free
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={guest.vegan}
                            onChange={(e) =>
                              update(guest.id, { vegan: e.target.checked })
                            }
                          />{" "}
                          Vegan
                        </label>
                      </div>
                    </fieldset>
                  </div>
                )}
              </div>
            ))}
            <div className="rsvp-actions">
              <button
                type="button"
                className="rsvp-back"
                onClick={() => {
                  setInvitation(null);
                  setSaved(false);
                }}
              >
                ← Back to search
              </button>
              <button type="submit" disabled={loading || saved}>
                {loading
                  ? "Saving..."
                  : saved
                    ? "Responses saved ✓"
                    : "Save our responses ↗"}
              </button>
            </div>
            {saved && (
              <div className="rsvp-success" role="status">
                <strong>You're all set!</strong>
                <p>
                  Your responses have been saved. Thank you for letting us know!
                  You can return anytime before RSVPs close to update your
                  answers.
                </p>
              </div>
            )}
          </form>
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
