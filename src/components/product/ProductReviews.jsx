import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Loader2, PenLine, ThumbsUp } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { createReviewFn, listReviewsFn, markReviewHelpfulFn } from "@/lib/review-fns";
import { ReviewStars } from "./ReviewStars";

const FITS = ["Small", "True to size", "Large"];
const PAGE_SIZE = 3;

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function FitBar({ fit }) {
  const active = FITS.indexOf(fit);
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        <span>Small</span>
        <span className={active === 1 ? "text-foreground" : ""}>True to size</span>
        <span>Large</span>
      </div>
      <div className="mt-2 flex gap-1">
        {FITS.map((item, index) => (
          <span key={item} className={`h-1.5 flex-1 rounded-full ${index === active ? "bg-foreground" : "bg-border"}`} />
        ))}
      </div>
    </div>
  );
}

function ReviewCard({ review, onHelpful, busy }) {
  return (
    <article className="border-b border-border py-4 first:pt-0 last:border-b-0">
      <ReviewStars value={review.rating} />
      <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
        <p className="text-[13px] font-bold">{review.author_name || "DawineStore customer"}</p>
        <p className="text-[11px] text-muted-foreground">{formatDate(review.created_date)}</p>
      </div>
      {review.title ? <p className="mt-1 text-[13px] font-semibold">{review.title}</p> : null}
      <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-foreground/80">{review.body}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        {review.fit ? <span>Fit: {review.fit}</span> : null}
        {review.size ? <span>Size ordered: {review.size}</span> : null}
        <button
          type="button"
          disabled={busy}
          onClick={() => onHelpful(review)}
          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 transition-colors hover:border-foreground disabled:opacity-50"
        >
          <ThumbsUp className="h-3 w-3" /> Helpful{review.helpful ? ` (${review.helpful})` : ""}
        </button>
      </div>
    </article>
  );
}

function ReviewForm({ handle, title, onCreated, onCancel }) {
  const createReview = useServerFn(createReviewFn);
  const [rating, setRating] = useState(5);
  const [fit, setFit] = useState("True to size");
  const [size, setSize] = useState("");
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (body.trim().length < 4) {
      setError("Please write a few words about the product.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const review = await createReview({
        data: {
          product_handle: handle,
          product_title: title,
          rating,
          title: heading.trim(),
          body: body.trim(),
          fit,
          size: size.trim(),
        },
      });
      onCreated(review);
    } catch {
      setError("Your review didn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-muted/40 p-4">
      <p className="text-[12px] font-bold uppercase tracking-[0.1em]">Write a review</p>

      <div className="mt-3 flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground">Your rating</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              onClick={() => setRating(star)}
              className="text-[15px] leading-none"
            >
              <span className={star <= rating ? "text-amber-400" : "text-border"}>★</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {FITS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFit(option)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              fit === option ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
            }`}
          >
            {option}
          </button>
        ))}
        <input
          value={size}
          onChange={(event) => setSize(event.target.value)}
          placeholder="Size ordered"
          className="h-8 w-28 rounded-full border border-input bg-card px-3 text-[11px] outline-none focus:border-foreground"
        />
      </div>

      <input
        value={heading}
        onChange={(event) => setHeading(event.target.value)}
        placeholder="Review title (optional)"
        className="mt-2 h-10 w-full rounded-full border border-input bg-card px-4 text-[12px] outline-none focus:border-foreground"
      />
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={4}
        placeholder="Tell shoppers about the fit, fabric and how it feels."
        className="mt-2 w-full rounded-2xl border border-input bg-card px-4 py-3 text-[12px] outline-none focus:border-foreground"
      />
      {error ? <p className="mt-2 text-[12px] text-price">{error}</p> : null}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-[11px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Post review"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-10 items-center rounded-full border border-border px-5 text-[11px] font-semibold uppercase tracking-[0.06em]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ProductReviews({ handle, title, full = false }) {
  const listReviews = useServerFn(listReviewsFn);
  const markHelpfulCall = useServerFn(markReviewHelpfulFn);
  const { isAuthenticated, navigateToLogin } = useAuth();

  const [state, setState] = useState({ items: [], next: null, hasMore: false, total: 0, average: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [writing, setWriting] = useState(false);
  const [helpfulId, setHelpfulId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listReviews({ data: { handle, limit: PAGE_SIZE } })
      .then((page) => {
        if (!active) return;
        setState({ items: page.items, next: page.next_cursor, hasMore: page.has_more, total: page.total, average: page.average });
      })
      .catch(() => {
        if (active) setError("Reviews couldn't load right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);

  useEffect(() => {
    const unsubscribe = base44.entities.Review.subscribe((event) => {
      const record = event?.data;
      if (!record || record.product_handle !== handle) return;
      setState((current) => {
        if (event.type === "create") {
          if (current.items.some((item) => item.id === record.id)) return current;
          return { ...current, items: [record, ...current.items], total: current.total + 1 };
        }
        if (event.type === "update") {
          return { ...current, items: current.items.map((item) => (item.id === record.id ? { ...item, ...record } : item)) };
        }
        if (event.type === "delete") {
          return { ...current, items: current.items.filter((item) => item.id !== record.id), total: Math.max(0, current.total - 1) };
        }
        return current;
      });
    });
    return unsubscribe;
  }, [handle]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await listReviews({ data: { handle, limit: PAGE_SIZE, cursor: state.next } });
      setState((current) => ({
        ...current,
        items: [...current.items, ...page.items.filter((item) => !current.items.some((existing) => existing.id === item.id))],
        next: page.next_cursor,
        hasMore: page.has_more,
        total: page.total,
        average: page.average,
      }));
    } catch {
      setError("More reviews couldn't load. Try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const addReview = (review) => {
    setState((current) =>
      current.items.some((item) => item.id === review.id)
        ? current
        : { ...current, items: [review, ...current.items], total: current.total + 1 },
    );
    setWriting(false);
  };

  const onHelpful = async (review) => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setHelpfulId(review.id);
    try {
      const result = await markHelpfulCall({ data: { id: review.id } });
      setState((current) => ({
        ...current,
        items: current.items.map((item) => (item.id === review.id ? { ...item, helpful: result.helpful } : item)),
      }));
    } catch {
      setError("Your vote didn't register. Try again.");
    } finally {
      setHelpfulId("");
    }
  };

  const dominantFit = useMemo(() => {
    const counts = new Map();
    state.items.forEach((review) => {
      if (review.fit) counts.set(review.fit, (counts.get(review.fit) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "True to size";
  }, [state.items]);

  return (
    <section className="mt-8 border-t border-border pt-6" aria-label="Customer reviews">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-black uppercase tracking-[0.06em]">Reviews</h2>
          <span className="text-[15px] font-bold">{state.total ? state.average.toFixed(1) : "—"}</span>
          <ReviewStars value={state.average} />
          <span className="text-[12px] text-muted-foreground">({state.total})</span>
        </div>
        {full ? null : (
          <Link
            to="/reviews/$handle"
            params={{ handle }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            See all reviews <ChevronRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">What customers are saying</p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/80">
          {state.total === 0
            ? "Be the first to review this product and help other shoppers choose."
            : `${Math.round((state.average / 5) * 100)}% of ${state.total} reviewers rate this piece ${state.average >= 4.5 ? "outstanding" : state.average >= 3.5 ? "well" : "fairly"}. Most say the fit runs ${dominantFit.toLowerCase()}.`}
        </p>
        <FitBar fit={dominantFit} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">
          Showing {state.items.length} of {state.total} review{state.total === 1 ? "" : "s"}
        </p>
        <button
          type="button"
          onClick={() => (isAuthenticated ? setWriting((value) => !value) : navigateToLogin())}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-foreground px-4 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background"
        >
          <PenLine className="h-3 w-3" /> Write a review
        </button>
      </div>

      {writing ? (
        <div className="mt-3">
          <ReviewForm handle={handle} title={title} onCreated={addReview} onCancel={() => setWriting(false)} />
        </div>
      ) : null}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-[12px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading reviews
        </div>
      ) : state.items.length ? (
        <div className="mt-2">
          {state.items.map((review) => (
            <ReviewCard key={review.id} review={review} onHelpful={onHelpful} busy={helpfulId === review.id} />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-[12px] text-muted-foreground">No reviews yet — be the first to share how it fits.</p>
      )}

      {state.hasMore ? (
        <button
          type="button"
          onClick={loadMore}
          disabled={loadingMore}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-foreground text-[11px] font-bold uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
        >
          {loadingMore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Load more"}
        </button>
      ) : null}

      {error ? <p className="mt-3 text-[11px] text-price">{error}</p> : null}
    </section>
  );
}