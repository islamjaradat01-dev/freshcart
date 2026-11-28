import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiEdit2, FiTrash2, FiMessageSquare } from "react-icons/fi";
import RatingStars from "../ui/RatingStars";
import Loader, { Spinner } from "../ui/Loader";
import { ConfirmModal } from "../ui/Modal";
import { useReviews } from "../../hooks/queries";
import { useAuth } from "../../context/AuthContext";
import { addReview, deleteReview, updateReview } from "../../api/catalog.api";
import { getErrorMessage } from "../../api/axiosInstance";
import { reviewSchema } from "../../utils/validationSchemas";
import { formatDate } from "../../utils/helpers";

function ReviewForm({ initial = { rating: 0, review: "" }, onSubmit, onCancel, submitLabel }) {
  const formik = useFormik({
    initialValues: initial,
    validationSchema: reviewSchema,
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      const ok = await onSubmit({ rating: values.rating, review: values.review.trim() });
      if (ok && !onCancel) helpers.resetForm();
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-3" noValidate>
      <div>
        <span className="label">Your rating</span>
        <RatingStars value={formik.values.rating} size={24} onChange={(v) => formik.setFieldValue("rating", v)} />
        {formik.touched.rating && formik.errors.rating && <p className="field-error">{formik.errors.rating}</p>}
      </div>
      <div>
        <label htmlFor="review" className="label">
          Your review
        </label>
        <textarea
          id="review"
          name="review"
          rows={3}
          value={formik.values.review}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Share your experience with this product..."
          className={`input ${formik.touched.review && formik.errors.review ? "input-error" : ""}`}
        />
        {formik.touched.review && formik.errors.review && <p className="field-error">{formik.errors.review}</p>}
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={formik.isSubmitting} className="btn-primary">
          {formik.isSubmitting && <Spinner />} {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function Reviews({ productId }) {
  const { isLoggedIn, userId } = useAuth();
  const queryClient = useQueryClient();
  const { data: reviews = [], isLoading } = useReviews(productId);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    queryClient.invalidateQueries({ queryKey: ["product", productId] });
  };

  const create = async (values) => {
    try {
      await addReview(productId, values);
      toast.success("Thanks for your review!");
      refresh();
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const update = async (values) => {
    try {
      await updateReview(editing._id, values);
      toast.success("Review updated");
      setEditing(null);
      refresh();
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteReview(toDelete._id);
      toast.success("Review deleted");
      setToDelete(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        {isLoading ? (
          <Loader />
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl bg-gray-50 py-12 text-center">
            <FiMessageSquare className="text-gray-300" size={40} />
            <p className="mt-3 font-semibold text-gray-700">No reviews yet</p>
            <p className="text-sm text-gray-500">Be the first to review this product.</p>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center gap-4 rounded-xl bg-green-50 p-4">
              <span className="text-4xl font-extrabold text-green-700">{avg.toFixed(1)}</span>
              <div>
                <RatingStars value={avg} size={16} />
                <p className="text-sm text-gray-500">Based on {reviews.length} reviews</p>
              </div>
            </div>
            <ul className="space-y-4">
              {reviews.map((r) => {
                const mine = userId && (r.user?._id ?? r.user) === userId;
                return (
                  <li key={r._id} className="card p-4">
                    {editing?._id === r._id ? (
                      <ReviewForm
                        initial={{ rating: r.rating, review: r.review }}
                        onSubmit={update}
                        onCancel={() => setEditing(null)}
                        submitLabel="Save changes"
                      />
                    ) : (
                      <div className="flex gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 font-bold uppercase text-white">
                          {r.user?.name?.[0] ?? "U"}
                        </span>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold">
                                {r.user?.name ?? "Customer"} {mine && <span className="text-xs font-normal text-green-600">(you)</span>}
                              </p>
                              <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                            </div>
                            <RatingStars value={r.rating} size={13} />
                          </div>
                          <p className="mt-2 text-sm text-gray-600">{r.review}</p>
                          {mine && (
                            <div className="mt-3 flex gap-3 text-xs font-semibold">
                              <button onClick={() => setEditing(r)} className="flex items-center gap-1 text-gray-500 hover:text-green-600">
                                <FiEdit2 /> Edit
                              </button>
                              <button onClick={() => setToDelete(r)} className="flex items-center gap-1 text-gray-500 hover:text-red-500">
                                <FiTrash2 /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <div className="card h-fit p-5">
        <h3 className="mb-4 font-bold text-gray-900">Write a review</h3>
        {isLoggedIn ? (
          <ReviewForm onSubmit={create} submitLabel="Submit review" />
        ) : (
          <p className="text-sm text-gray-500">
            Please{" "}
            <Link to="/login" className="font-semibold text-green-600 hover:underline">
              log in
            </Link>{" "}
            to write a review.
          </p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete review?"
        text="This will permanently remove your review."
        confirmLabel="Delete"
      />
    </div>
  );
}
