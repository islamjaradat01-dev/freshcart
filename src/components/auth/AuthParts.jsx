import { useRef, useState } from "react";
import { FiEye, FiEyeOff, FiCheck, FiTruck, FiShield, FiTag, FiStar } from "react-icons/fi";
import { FormField } from "../ui/Common";

const BENEFITS = [
  { icon: FiTruck, title: "Fast Delivery", text: "Get your order at your door in record time" },
  { icon: FiShield, title: "Secure Payments", text: "Pay cash on delivery or online with confidence" },
  { icon: FiTag, title: "Exclusive Deals", text: "Members get early access to discounts" },
];

/** Split layout used by every auth page (matches the Figma auth screens). */
export function AuthShell({ title, subtitle, children, sideTitle = "Fresh groceries & more, delivered.", icon: Icon }) {
  return (
    <section className="bg-gray-50 py-10 sm:py-16">
      <div className="container-x grid items-stretch gap-8 lg:grid-cols-2">
        <div className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 to-emerald-500 p-10 text-white lg:flex lg:flex-col">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-white/10" />
          <p className="relative text-sm font-semibold uppercase tracking-widest text-white/80">FreshCart</p>
          <h2 className="relative mt-4 text-4xl font-extrabold leading-tight">{sideTitle}</h2>
          <p className="relative mt-3 text-white/85">
            Join thousands of happy customers who shop smarter with FreshCart every day.
          </p>
          <ul className="relative mt-10 space-y-5">
            {BENEFITS.map(({ icon: BIcon, title: t, text }) => (
              <li key={t} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <BIcon size={20} />
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-white/80">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="relative mt-auto flex items-center gap-3 rounded-2xl bg-white/15 p-4 backdrop-blur">
            <div className="flex text-amber-300">
              {Array.from({ length: 5 }).map((_, i) => (
                <FiStar key={i} className="fill-current" />
              ))}
            </div>
            <p className="text-sm">"Best online shopping experience I've had!"</p>
          </div>
        </div>

        <div className="card flex flex-col justify-center p-6 sm:p-10">
          {Icon && (
            <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
              <Icon size={26} />
            </span>
          )}
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-gray-500">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <FormField {...props} type={show ? "text" : "password"} inputClassName="pr-10">
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <FiEyeOff /> : <FiEye />}
      </button>
    </FormField>
  );
}

export function StepIndicator({ step }) {
  const steps = ["Email", "Verify code", "New password"];
  return (
    <ol className="mb-8 flex items-center">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const active = n === step;
        return (
          <li key={label} className={`flex items-center ${i < steps.length - 1 ? "flex-1" : ""}`}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  done ? "bg-green-600 text-white" : active ? "border-2 border-green-600 text-green-600" : "bg-gray-100 text-gray-400"
                }`}
              >
                {done ? <FiCheck /> : n}
              </span>
              <span className={`text-[11px] font-medium ${active || done ? "text-green-700" : "text-gray-400"}`}>{label}</span>
            </div>
            {i < steps.length - 1 && <span className={`mx-2 mb-5 h-0.5 flex-1 ${done ? "bg-green-600" : "bg-gray-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

export function OtpInput({ length = 6, value, onChange }) {
  const refs = useRef([]);
  const digits = value.padEnd(length, " ").slice(0, length).split("");

  const setDigit = (i, d) => {
    const arr = value.padEnd(length, " ").split("");
    arr[i] = d || " ";
    onChange(arr.join("").replace(/\s+$/, ""));
  };

  const handleChange = (i, e) => {
    const d = e.target.value.replace(/\D/g, "").slice(-1);
    setDigit(i, d);
    if (d && i < length - 1) refs.current[i + 1]?.focus();
  };

  const handleKey = (i, e) => {
    if (e.key === "Backspace" && !digits[i].trim() && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    refs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d.trim()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          className="h-12 w-full max-w-14 rounded-lg border border-gray-300 text-center text-xl font-bold focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 sm:h-14"
        />
      ))}
    </div>
  );
}
