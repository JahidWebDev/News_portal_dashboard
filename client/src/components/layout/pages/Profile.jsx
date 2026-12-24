
"use client";

import React, { useEffect, useState, useContext } from "react";
import { FaCamera, FaEye, FaEyeSlash } from "react-icons/fa";
import toast from "react-hot-toast";
import storeContext from "../../../context/storeContext";
import { base_url } from "../../../config/config";

const PasswordField = ({
  id,
  label,
  placeholder,
  autoComplete,
  value,
  onChange,
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-4 pr-12 text-gray-800 outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-gray-500 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-600"
        >
          {show ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
};

const Profile = () => {
  const { store, dispatch } = useContext(storeContext);

  const user = store?.user;
  const token = store?.token;

  const [preview, setPreview] = useState("");

  // Gmail States
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  // Password States
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Preview cleanup
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // IMAGE PREVIEW
  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    setPreview(URL.createObjectURL(file));
  };

  // CHANGE GMAIL
  const handleEmailSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login again");
      return;
    }

    if (!currentEmail.trim() || !newEmail.trim() || !currentPassword) {
      toast.error("All fields are required");
      return;
    }

    if (currentEmail.trim().toLowerCase() === newEmail.trim().toLowerCase()) {
      toast.error("New Gmail must be different");
      return;
    }

    try {
      setEmailLoading(true);

      const response = await fetch(
        `${base_url}/api/auth/profile/change-email`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentEmail: currentEmail.trim().toLowerCase(),
            newEmail: newEmail.trim().toLowerCase(),
            currentPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email update failed");
      }

      dispatch({
        type: "PROFILE_UPDATE",
        payload: {
          user: data.user,
          token: data.token,
        },
      });

      setCurrentEmail("");
      setNewEmail("");
      setCurrentPassword("");

      toast.success(data.message || "Gmail updated successfully");
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setEmailLoading(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login again");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await fetch(
        `${base_url}/api/auth/profile/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            old_password: oldPassword,
            new_password: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password update failed");
      }

      dispatch({
        type: "PROFILE_UPDATE",
        payload: {
          user,
          token: data.token,
        },
      });

      setOldPassword("");
      setNewPassword("");

      toast.success(data.message || "Password updated successfully");
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setPasswordLoading(false);
    }
  };

  const displayName = user?.name || "Admin";
  const displayEmail = user?.email || "";

  const initials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mt-6 grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">

      {/* PROFILE CARD */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white text-center shadow-sm">
        <div className="h-28 bg-gradient-to-r from-red-600 to-black" />

        <div className="-mt-16 flex flex-col items-center px-6 pb-6">
          <label
            htmlFor="img"
            className="group relative flex h-32 w-32 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-gray-100 shadow-md"
          >
            {preview ? (
              <img
                src={preview}
                alt="Profile preview"
                className="h-full w-full rounded-full object-cover"
              />
            ) : user?.image ? (
              <img
                src={`${base_url}/${user.image.replace(/^\/+/, "")}`}
                alt="Profile"
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-gray-500">
                {initials || "JS"}
              </span>
            )}

            <span className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-red-600 text-white transition group-hover:bg-black">
              <FaCamera />
            </span>
          </label>

          <input
            id="img"
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="sr-only"
          />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            {displayName}
          </h2>

          <p className="break-all text-sm text-gray-500">
            {displayEmail}
          </p>

          <span className="mt-3 rounded-full bg-red-50 px-4 py-1 text-sm font-semibold text-red-700">
            {user?.role || "Admin"}
          </span>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex flex-col gap-6">

        {/* CHANGE EMAIL CARD */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold text-gray-900">
            Change Gmail
          </h2>

          <p className="mt-1 border-b border-gray-200 pb-4 text-sm text-gray-500">
            Enter your current Gmail and new Gmail.
          </p>

          <form onSubmit={handleEmailSubmit} className="mt-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* CURRENT GMAIL */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="current_email"
                  className="text-sm font-medium text-gray-700"
                >
                  Current Gmail
                </label>

                <input
                  id="current_email"
                  type="email"
                  placeholder="Enter current Gmail"
                  value={currentEmail}
                  onChange={(e) => setCurrentEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 px-4 text-gray-800 outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
                />
              </div>

              {/* NEW GMAIL */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="new_email"
                  className="text-sm font-medium text-gray-700"
                >
                  New Gmail
                </label>

                <input
                  id="new_email"
                  type="email"
                  placeholder="Enter new Gmail"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 px-4 text-gray-800 outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
                />
              </div>

              {/* CURRENT PASSWORD */}
              <div className="md:col-span-2">
                <PasswordField
                  id="current_password"
                  label="Current Password"
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

            </div>

            <div className="mt-6 text-right">
              <button
                type="submit"
                disabled={emailLoading}
                className="w-full rounded-lg bg-gradient-to-r from-red-600 to-black px-8 py-3 font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-4 focus-visible:ring-red-200 md:w-auto"
              >
                {emailLoading ? "Updating..." : "Update Gmail"}
              </button>
            </div>
          </form>
        </div>

        {/* PASSWORD CARD */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold text-gray-900">
            Change Password
          </h2>

          <p className="mt-1 border-b border-gray-200 pb-4 text-sm text-gray-500">
            Enter your old password, then choose a new one.
          </p>

          <form onSubmit={handlePasswordSubmit} className="mt-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <PasswordField
                id="old_password"
                label="Old Password"
                placeholder="Enter old password"
                autoComplete="current-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />

              <PasswordField
                id="new_password"
                label="New Password"
                placeholder="Enter new password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

            </div>

            <div className="mt-6 text-right">
              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full rounded-lg bg-gradient-to-r from-red-600 to-black px-8 py-3 font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-4 focus-visible:ring-red-200 md:w-auto"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
