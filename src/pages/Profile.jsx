import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiUser, FiMapPin, FiPackage, FiHeart, FiLogOut, FiPlus, FiTrash2, FiEye, FiLock, FiPhone } from "react-icons/fi";
import { Breadcrumb, FormField, PageTitle } from "../components/ui/Common";
import { PasswordField } from "../components/auth/AuthParts";
import Modal, { ConfirmModal } from "../components/ui/Modal";
import Loader, { Spinner } from "../components/ui/Loader";
import EmptyState from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useAddresses } from "../hooks/queries";
import { changePassword, updateMe } from "../api/auth.api";
import { addAddress, getAddress, removeAddress } from "../api/shop.api";
import { getErrorMessage } from "../api/axiosInstance";
import { addressSchema, changePasswordSchema, profileSchema } from "../utils/validationSchemas";

function Settings() {
  const { user, updateUser, saveSession } = useAuth();

  const profile = useFormik({
    enableReinitialize: true,
    initialValues: { name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" },
    validationSchema: profileSchema,
    onSubmit: async (values) => {
      try {
        const res = await updateMe(values);
        updateUser({ ...user, ...(res?.user ?? values), phone: values.phone });
        toast.success("Profile updated successfully");
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  const password = useFormik({
    initialValues: { currentPassword: "", password: "", rePassword: "" },
    validationSchema: changePasswordSchema,
    onSubmit: async (values, helpers) => {
      try {
        const res = await changePassword(values);
        if (res?.token) saveSession(res.token, res.user ? { ...user, ...res.user } : user);
        toast.success("Password changed successfully");
        helpers.resetForm();
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <FiUser className="text-green-600" /> Account Information
        </h2>
        <p className="mt-1 text-sm text-gray-500">Update your name, email and phone number.</p>
        <form onSubmit={profile.handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <FormField formik={profile} name="name" label="Full name" />
          </div>
          <FormField formik={profile} name="email" type="email" label="Email" />
          <FormField formik={profile} name="phone" type="tel" label="Phone" placeholder="01012345678" />
          <div className="sm:col-span-2">
            <button type="submit" disabled={profile.isSubmitting} className="btn-primary">
              {profile.isSubmitting && <Spinner />} Save changes
            </button>
          </div>
        </form>
      </div>

      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <FiLock className="text-green-600" /> Change Password
        </h2>
        <p className="mt-1 text-sm text-gray-500">Use a strong password with letters and numbers.</p>
        <form onSubmit={password.handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <PasswordField formik={password} name="currentPassword" label="Current password" autoComplete="current-password" />
          </div>
          <PasswordField formik={password} name="password" label="New password" autoComplete="new-password" />
          <PasswordField formik={password} name="rePassword" label="Confirm new password" autoComplete="new-password" />
          <div className="sm:col-span-2">
            <button type="submit" disabled={password.isSubmitting} className="btn-primary">
              {password.isSubmitting && <Spinner />} Update password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddressDetails({ id }) {
  const { data, isLoading } = useQuery({ queryKey: ["address", id], queryFn: () => getAddress(id), enabled: Boolean(id) });
  if (isLoading) return <Loader />;
  if (!data) return <p className="text-sm text-gray-500">Address not found.</p>;
  return (
    <dl className="space-y-3 text-sm">
      {[
        ["Name", data.name],
        ["Details", data.details],
        ["City", data.city],
        ["Phone", data.phone],
      ].map(([k, v]) => (
        <div key={k} className="rounded-lg bg-gray-50 px-4 py-3">
          <dt className="text-xs text-gray-400">{k}</dt>
          <dd className="font-medium text-gray-800">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Addresses() {
  const queryClient = useQueryClient();
  const { data: addresses = [], isLoading } = useAddresses();
  const [adding, setAdding] = useState(false);
  const [viewId, setViewId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const formik = useFormik({
    initialValues: { name: "", details: "", phone: "", city: "" },
    validationSchema: addressSchema,
    onSubmit: async (values, helpers) => {
      try {
        await addAddress(values);
        toast.success("Address added");
        queryClient.invalidateQueries({ queryKey: ["addresses"] });
        helpers.resetForm();
        setAdding(false);
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await removeAddress(toDelete._id);
      toast.success("Address removed");
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FiMapPin className="text-green-600" /> My Addresses
          </h2>
          <p className="mt-1 text-sm text-gray-500">Manage your saved delivery addresses.</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary !py-2">
          <FiPlus /> Add address
        </button>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : addresses.length === 0 ? (
          <EmptyState icon={FiMapPin} title="No saved addresses" text="Add an address to speed up checkout." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <div key={a._id} className="rounded-xl border border-gray-100 p-4 transition hover:border-green-200">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold">
                    <FiMapPin className="text-green-600" /> {a.name}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => setViewId(a._id)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-green-600" aria-label="View address">
                      <FiEye />
                    </button>
                    <button onClick={() => setToDelete(a)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500" aria-label="Delete address">
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">{a.details}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                  {a.city} Â· <FiPhone size={12} /> {a.phone}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add new address">
        <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
          <FormField formik={formik} name="name" label="Address name" placeholder="Home, Work..." />
          <FormField formik={formik} name="details" label="Details" placeholder="Street, building, apartment" />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField formik={formik} name="city" label="City" placeholder="Cairo" />
            <FormField formik={formik} name="phone" type="tel" label="Phone" placeholder="01012345678" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAdding(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={formik.isSubmitting} className="btn-primary">
              {formik.isSubmitting && <Spinner />} Save address
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(viewId)} onClose={() => setViewId(null)} title="Address details">
        {viewId && <AddressDetails id={viewId} />}
      </Modal>

      <ConfirmModal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete address?"
        text={`"${toDelete?.name}" will be removed from your saved addresses.`}
        confirmLabel="Delete"
      />
    </div>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "addresses" ? "addresses" : "settings";

  const tabClass = (active) =>
    `flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
      active ? "bg-green-600 text-white" : "text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <>
      <PageTitle title="My Profile" />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "My Profile" }]} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="card h-fit p-4">
            <div className="flex items-center gap-3 border-b border-gray-100 px-2 pb-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-lg font-bold uppercase text-white">
                {user?.name?.[0] ?? "U"}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-gray-400">{user?.email ?? "FreshCart member"}</p>
              </div>
            </div>
            <nav className="mt-3 space-y-1">
              <button onClick={() => setParams({})} className={tabClass(tab === "settings")}>
                <FiUser /> Settings
              </button>
              <button onClick={() => setParams({ tab: "addresses" })} className={tabClass(tab === "addresses")}>
                <FiMapPin /> Addresses
              </button>
              <Link to="/allorders" className={tabClass(false)}>
                <FiPackage /> My Orders
              </Link>
              <Link to="/wishlist" className={tabClass(false)}>
                <FiHeart /> Wishlist
              </Link>
              <button
                onClick={() => {
                  logout();
                  toast.success("You have been logged out");
                  navigate("/login");
                }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"
              >
                <FiLogOut /> Logout
              </button>
            </nav>
          </aside>
          <div>{tab === "settings" ? <Settings /> : <Addresses />}</div>
        </div>
      </section>
    </>
  );
}
