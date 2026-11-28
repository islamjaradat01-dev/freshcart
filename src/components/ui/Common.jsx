import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { FiChevronRight, FiHome } from "react-icons/fi";

export function PageTitle({ title }) {
  return (
    <Helmet>
      <title>{title ? `${title} | FreshCart` : "FreshCart"}</title>
    </Helmet>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
      <Link to="/" className="flex items-center gap-1 hover:text-green-600">
        <FiHome size={14} /> Home
      </Link>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <FiChevronRight size={14} className="text-gray-300" />
          {item.to ? (
            <Link to={item.to} className="hover:text-green-600">
              {item.label}
            </Link>
          ) : (
            <span className="line-clamp-1 font-medium text-gray-800">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SectionTitle({ first, highlight, action }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="flex items-center gap-3 text-xl font-bold text-gray-900 sm:text-2xl">
        <span className="h-7 w-1.5 shrink-0 rounded-full bg-green-600" />
        <span>
          {first} <span className="text-green-600">{highlight}</span>
        </span>
      </h2>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, breadcrumb = [], image, children }) {
  return (
    <section className="bg-gradient-to-br from-green-600 to-emerald-500 text-white">
      <div className="container-x flex items-center gap-5 py-10">
        {image && (
          <img src={image} alt="" className="hidden h-20 w-20 rounded-2xl bg-white object-contain p-2 shadow-lg sm:block" />
        )}
        <div className="flex-1">
          <div className="[&_a]:text-white/80 [&_a:hover]:text-white [&_span]:text-white/90 [&_svg]:text-white/60">
            <Breadcrumb items={breadcrumb} />
          </div>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-white/85 sm:text-base">{subtitle}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function FormField({ formik, name, label, type = "text", placeholder, as, children, inputClassName = "", ...rest }) {
  const error = formik.touched[name] && formik.errors[name];
  const Comp = as ?? "input";
  return (
    <div>
      {label && (
        <label htmlFor={name} className="label">
          {label}
        </label>
      )}
      <div className="relative">
        <Comp
          id={name}
          name={name}
          type={as ? undefined : type}
          placeholder={placeholder}
          value={formik.values[name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={`input ${error ? "input-error" : ""} ${inputClassName}`}
          aria-invalid={Boolean(error)}
          {...rest}
        />
        {children}
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
