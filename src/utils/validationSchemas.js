import * as Yup from "yup";

export const PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;

const email = Yup.string().trim().email("Enter a valid email address").required("Email is required");
const password = Yup.string()
  .required("Password is required")
  .matches(PASSWORD_REGEX, "At least 6 characters with an uppercase letter, a lowercase letter and a number");
const phone = Yup.string().required("Phone is required").matches(PHONE_REGEX, "Enter a valid Egyptian phone number");

export const loginSchema = Yup.object({
  email,
  password: Yup.string().required("Password is required"),
});

export const registerSchema = Yup.object({
  name: Yup.string().trim().min(3, "Name must be at least 3 characters").max(20, "Name must be at most 20 characters").required("Name is required"),
  email,
  phone,
  password,
  rePassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
  terms: Yup.boolean().oneOf([true], "You must accept the terms"),
});

export const forgotSchema = Yup.object({ email });

export const resetSchema = Yup.object({
  email,
  newPassword: password,
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords do not match")
    .required("Please confirm your password"),
});

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required("Current password is required"),
  password,
  rePassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your new password"),
});

export const profileSchema = Yup.object({
  name: Yup.string().trim().min(3, "Name must be at least 3 characters").required("Name is required"),
  email,
  phone,
});

export const addressSchema = Yup.object({
  name: Yup.string().trim().required("Address name is required"),
  details: Yup.string().trim().min(5, "Please add more details").required("Details are required"),
  phone,
  city: Yup.string().trim().required("City is required"),
});

export const reviewSchema = Yup.object({
  rating: Yup.number().min(1, "Please choose a rating").max(5).required("Please choose a rating"),
  review: Yup.string().trim().min(3, "Review is too short").required("Please write your review"),
});

export function passwordStrength(value = "") {
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  if (score <= 2) return { label: "Weak", color: "bg-red-500", width: "w-1/3" };
  if (score <= 3) return { label: "Medium", color: "bg-yellow-500", width: "w-2/3" };
  return { label: "Strong", color: "bg-green-600", width: "w-full" };
}
