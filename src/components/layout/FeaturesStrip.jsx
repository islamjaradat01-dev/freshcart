import { FiTruck, FiShield, FiRefreshCw, FiHeadphones } from "react-icons/fi";

const FEATURES = [
  { icon: FiTruck, title: "Free Shipping", text: "On orders over 500 EGP", color: "bg-blue-50 text-blue-600" },
  { icon: FiShield, title: "Secure Payment", text: "100% secure transactions", color: "bg-green-50 text-green-600" },
  { icon: FiRefreshCw, title: "Easy Returns", text: "14-day return policy", color: "bg-orange-50 text-orange-500" },
  { icon: FiHeadphones, title: "24/7 Support", text: "Dedicated support team", color: "bg-purple-50 text-purple-600" },
];

export default function FeaturesStrip({ compact = false }) {
  return (
    <div className="container-x grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {FEATURES.map(({ icon: Icon, title, text, color }) => (
        <div
          key={title}
          className={`flex items-center gap-3 rounded-xl ${compact ? "" : "border border-gray-100 bg-white p-4 shadow-sm"}`}
        >
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${color}`}>
            <Icon size={19} />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-800">{title}</p>
            <p className="text-xs text-gray-500">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
