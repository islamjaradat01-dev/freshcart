import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const SLIDES = [
  {
    title: "Fresh Products Delivered to your Door",
    text: "Get 20% off your first order",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=70",
    primary: { label: "Shop Now", to: "/products" },
    secondary: { label: "View Deals", to: "/search?sort=-sold" },
  },
  {
    title: "Premium Quality Guaranteed",
    text: "Top brands, fresh arrivals every single day",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=70",
    primary: { label: "Shop Now", to: "/products" },
    secondary: { label: "Browse Brands", to: "/brands" },
  },
  {
    title: "Fast & Free Delivery",
    text: "Free shipping on every order over 500 EGP",
    image: "https://images.unsplash.com/photo-1601598851547-4302969d0614?auto=format&fit=crop&w=1600&q=70",
    primary: { label: "Order Now", to: "/products" },
    secondary: { label: "Categories", to: "/categories" },
  },
];

export default function HeroSlider() {
  return (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      autoplay={{ delay: 5000, disableOnInteraction: false }}
      navigation
      pagination={{ clickable: true }}
      loop
      className="hero-swiper"
    >
      {SLIDES.map((s) => (
        <SwiperSlide key={s.title}>
          <div className="relative h-[340px] overflow-hidden bg-green-600 sm:h-[420px]">
            <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-green-700/95 via-green-600/80 to-green-500/30" />
            <div className="container-x relative flex h-full flex-col justify-center text-white">
              <h1 className="max-w-lg text-3xl font-extrabold leading-tight sm:text-5xl">{s.title}</h1>
              <p className="mt-3 text-base text-white/90 sm:text-lg">{s.text}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={s.primary.to} className="btn bg-white text-green-700 shadow-lg hover:bg-green-50">
                  {s.primary.label}
                </Link>
                <Link to={s.secondary.to} className="btn border-2 border-white text-white hover:bg-white/15">
                  {s.secondary.label}
                </Link>
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
