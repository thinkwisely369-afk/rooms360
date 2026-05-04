import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Star, MessageSquare, LogIn, Send, Loader2 } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Review {
  id: number;
  reviewer_name: string;
  reviewer_avatar: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
}

interface ReviewsModalProps {
  propertyId: string;
  propertyName: string;
  onClose: () => void;
}

const StarPicker = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((s) => (
      <button key={s} type="button" onClick={() => onChange(s)}>
        <Star
          size={28}
          className={s <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
        />
      </button>
    ))}
  </div>
);

const Avatar = ({ name, avatar }: { name: string; avatar: string | null }) => {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        referrerPolicy="no-referrer"
        className="w-9 h-9 rounded-full object-cover shrink-0"
      />
    );
  }
  return (
    <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0 text-primary font-bold text-sm">
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

const ReviewsModal = ({ propertyId, propertyName, onClose }: ReviewsModalProps) => {
  const { toast } = useToast();
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState<number | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const [credential, setCredential] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerAvatar, setReviewerAvatar] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${apiUrl}/properties/${propertyId}/reviews`)
      .then((r) => r.json())
      .then((data) => {
        setReviews(data.reviews || []);
        setAverage(data.average);
      })
      .catch(() => {
        toast({ variant: "destructive", title: "Failed to load reviews" });
      })
      .finally(() => setLoadingReviews(false));
  }, [propertyId]);

  const handleGoogleSuccess = (response: { credential?: string }) => {
    if (!response.credential) return;
    try {
      const parts = response.credential.split(".");
      if (parts.length !== 3) throw new Error("malformed jwt");
      const payload = JSON.parse(atob(parts[1]));
      setCredential(response.credential);
      setReviewerName(payload.name ?? "Guest");
      setReviewerAvatar(payload.picture ?? null);
    } catch {
      toast({ variant: "destructive", title: "Google sign-in failed", description: "Could not read profile." });
    }
  };

  const handleSubmit = async () => {
    if (!credential) return;
    if (rating === 0) {
      toast({ variant: "destructive", title: "Select a rating", description: "Please choose 1–5 stars." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/properties/${propertyId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ credential, rating, comment }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to submit review");
      }
      const newReview = await res.json();
      setReviews((prev) => [newReview, ...prev.filter((r) => r.reviewer_name !== reviewerName)]);
      setAverage(null); // will refresh on next open
      setRating(0);
      setComment("");
      setCredential(null);
      toast({ title: "Review submitted!", description: "Thank you for your feedback." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="glass-card rounded-2xl w-full max-w-lg max-h-[85dvh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <MessageSquare size={18} className="text-primary" />
              Reviews
            </h2>
            <p className="text-xs text-muted-foreground">{propertyName}</p>
          </div>
          <div className="flex items-center gap-3">
            {average !== null && (
              <div className="flex items-center gap-1 text-amber-500 font-bold">
                <Star size={15} className="fill-amber-400" />
                <span>{average}</span>
                <span className="text-xs text-muted-foreground font-normal">({reviews.length})</span>
              </div>
            )}
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable reviews list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0 overscroll-contain" style={{ WebkitOverflowScrolling: "touch" }}>
          {loadingReviews ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-primary" size={24} />
            </div>
          ) : reviews.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">
              No reviews yet. Be the first!
            </p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="flex gap-3">
                <Avatar name={review.reviewer_name} avatar={review.reviewer_avatar} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-medium text-sm text-foreground">{review.reviewer_name}</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={s <= review.rating ? "fill-amber-400 text-amber-400" : "text-muted"}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{review.comment}</p>
                  )}
                  <p className="text-[10px] text-muted-foreground/60 mt-1">
                    {new Date(review.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Write a review */}
        <div className="border-t border-border px-5 py-4 space-y-3 shrink-0 bg-muted/20 rounded-b-2xl">
          {!credential ? (
            <div className="flex flex-col items-center gap-2 py-1">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <LogIn size={13} /> Sign in with Google to leave a review
              </p>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast({ variant: "destructive", title: "Google sign-in failed" })}
                shape="pill"
                size="medium"
                text="signin_with"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Avatar name={reviewerName} avatar={reviewerAvatar} />
                <span className="text-sm font-medium text-foreground">{reviewerName}</span>
              </div>
              <StarPicker value={rating} onChange={setRating} />
              <Textarea
                placeholder="Share your experience (optional)..."
                rows={2}
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="resize-none text-sm"
              />
              <div className="flex gap-2">
                <Button
                  className="flex-1 gap-2"
                  onClick={handleSubmit}
                  disabled={submitting || rating === 0}
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  Submit Review
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCredential(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ReviewsModal;
