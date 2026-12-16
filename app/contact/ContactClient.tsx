"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { submitContactForm, fetchGlobalLocations, fetchBranchLocations, MEDIA_BASE_URL } from "@/lib/api";
import Captcha from "@/components/Captcha";
import { useLanguage } from "@/lib/LanguageContext";
import { useCountry } from "@/lib/CountryContext";
import PhoneInput from "@/components/PhoneInput";

const DEFAULT_MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3607.925180959023!2d55.3063243!3d25.2731022!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f434c000c7b25%3A0xb8e31f115675e985!2sSkill%20Mount%20Electronics%20Trading%20LLC%20-%20Skill%20Tech!5e0!3m2!1sen!2sae!4v1710000000000";

function resolveMapEmbedSrc(embedInput?: string, address?: string, countryCode?: string): string {
  if (embedInput && embedInput.trim()) {
    const trimmed = embedInput.trim();
    const iframeMatch = trimmed.match(/src=["']([^"']+)["']/i);
    const extracted = iframeMatch ? iframeMatch[1].trim() : trimmed;
    if (extracted.startsWith("https://") || extracted.startsWith("http://")) {
      return extracted;
    }
  }
  if (address && address.trim() && countryCode !== "ae") {
    return `https://maps.google.com/maps?q=${encodeURIComponent(address.trim())}&output=embed`;
  }
  return DEFAULT_MAP_EMBED_URL;
}

type StaticBranchCard = {
  id: number;
  icon: string;
  title: string;
  address: string;
  tel?: string;
  mob?: string;
  mobileDash?: string;
  email: string;
  workingHours?: string;
  directionsUrl: string;
  image?: string;
};

const STATIC_BRANCH_CARDS: StaticBranchCard[] = [
  {
    id: 1,
    icon: "store",
    title: "Showroom",
    address:
      "Skill Mount Electronics Trading LLC P.O Box 381108, Shop No 28- 31, Mhd Al Dallal Building, Satellite Market, Naif, Deira, Dubai, UAE.",
    tel: "+971 4 234 7770",
    mob: "+971 55 1770360",
    email: "info@skilltechonline.com",
    workingHours: "Monday to Saturday 09.00 AM to 10.00 PM | Sunday: Closed",
    directionsUrl: "https://maps.google.com/?q=Skill+Mount+Electronics+Trading+LLC+Naif+Deira+Dubai",
    image: "/images/branches/showroom.webp",
  },
  {
    id: 2,
    icon: "store",
    title: "LED TV Experience Centre",
    address:
      "Shop No. 36, Baghlaf Building, Satellite Market, Naif, Deira, Dubai - UAE",
    tel: "+971 4 331 0016",
    mob: "+971 50 194 8625",
    email: "info@skilltechonline.com",
    workingHours: "Monday to Saturday 09.00 AM to 10.00 PM | Sunday: Closed",
    directionsUrl: "https://maps.google.com/?q=Baghlaf+Building+Satellite+Market+Naif+Deira+Dubai",
    image: "/images/branches/led-tv-experience-centre.webp",
  },
  {
    id: 3,
    icon: "building",
    title: "Corporate Office",
    address:
      "Skill Tech Group of Companies Office# F03 Al Awadhi Building, Opp. New California Hotel, Dubai - UAE, PB No. 381108",
    tel: "+971 4 399 2851",
    mob: "+971 50 963 7077",
    email: "info@skilltechonline.com",
    workingHours: "Monday to Friday 09.00 AM to 07.00 PM | Saturday & Sunday: Closed",
    directionsUrl: "https://maps.google.com/?q=Al+Awadhi+Building+Opp+New+California+Hotel+Dubai",
    image: "/images/branches/corporate-office.webp",
  },
  {
    id: 4,
    icon: "building",
    title: "Administrative Office",
    address:
      "Skill Tech Group of Companies Office# F04 Al Awadhi Building, Opp. New California Hotel, Dubai - UAE, PB No. 381108",
    mobileDash: "+971 52 703 4934 | +971 58 103 7980",
    email: "info@skilltechonline.com",
    workingHours: "Monday to Friday 09.00 AM to 07.00 PM | Saturday & Sunday: Closed",
    directionsUrl: "https://maps.google.com/?q=Al+Awadhi+Building+Opp+New+California+Hotel+Dubai",
    image: "/images/branches/administrative-office.webp",
  },
  {
    id: 5,
    icon: "warehouse",
    title: "Mounts & Carts Warehouse",
    address: "WH#04 - Block A, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/mounts-carts-warehouse.jpg",
  },
  {
    id: 6,
    icon: "warehouse",
    title: "LED TV Warehouse",
    address: "WH#02 - Block A, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/led-tv-warehouse.webp",
  },
  {
    id: 7,
    icon: "warehouse",
    title: "AV Solutions Warehouse",
    address: "WH#06 - Block B, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/av-solutions-warehouse.webp",
  },
  {
    id: 8,
    icon: "warehouse",
    title: "Customised Solution Centre Warehouse",
    address: "WH#11 - Block C, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/customised-solution-warehouse.webp",
  },
  {
    id: 9,
    icon: "warehouse",
    title: "AV & Accessories Warehouse",
    address: "WH#03 - Block B, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/av-accessories-warehouse.webp",
  },
  {
    id: 10,
    icon: "warehouse",
    title: "CCTV Mounts Warehouse",
    address: "WH#02 - Block B, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/cctv-mounts-warehouse.webp",
  },
  {
    id: 11,
    icon: "warehouse",
    title: "Digital Kiosk & Podium Warehouse",
    address: "WH#07 - Block D, Aber Properties, Industrial Area 18, Sharjah - UAE",
    tel: "+971 555 24 5540",
    email: "info@skilltechonline.com",
    directionsUrl: "https://maps.google.com/?q=Aber+Properties+Industrial+Area+18+Sharjah+UAE",
    image: "/images/branches/digital-kiosk-warehouse.webp",
  },
];

function getGlobalOfficeVisual(countryName: string): { flag: string; image?: string; gccCode?: string } {
  const lower = (countryName || "").toLowerCase();
  if (lower.includes("emirates") || lower === "uae") return { flag: "/images/flags/ae.svg", gccCode: "ae" };
  if (lower.includes("oman")) return { flag: "/images/flags/om.svg", image: "/images/offices/oman.jpg", gccCode: "om" };
  if (lower.includes("bahrain")) return { flag: "/images/flags/bh.svg", image: "/images/offices/bahrain.jpg", gccCode: "bh" };
  if (lower.includes("qatar")) return { flag: "/images/flags/qa.svg", image: "/images/offices/qatar.jpg", gccCode: "qa" };
  if (lower.includes("saudi")) return { flag: "/images/flags/sa.svg", image: "/images/offices/saudi-arabia.jpg", gccCode: "sa" };
  if (lower.includes("india")) return { flag: "/images/flags/in.svg", image: "/images/offices/india.jpg" };
  if (lower.includes("united kingdom") || lower === "uk") return { flag: "/images/flags/gb.svg", image: "/images/offices/uk.jpg" };
  if (lower.includes("china")) return { flag: "/images/flags/cn.svg", image: "/images/offices/china.jpg" };
  if (lower.includes("uzbekistan")) return { flag: "/images/flags/uz.svg", image: "/images/offices/uzbekistan.jpg" };
  return { flag: "/images/flags/ae.svg" };
}

export default function ContactClient() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const { country, countries } = useCountry();
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    address: "",
    comments: "",
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: "",
  });

  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);
  const [locations, setLocations] = useState<any[]>([]);
  const [branchLocations, setBranchLocations] = useState<any[]>([]);
  const [isCaptcha, setIsCaptcha] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [locationsData, branchData] = await Promise.all([
          fetchGlobalLocations(),
          fetchBranchLocations()
        ]);
        setLocations(locationsData);
        setBranchLocations(branchData);
      } catch (error) {
        console.error("Failed to load locations", error);
      }
    }
    loadData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { name: string; value: string } },
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCaptchaVerified) {
      setStatus({
        loading: false,
        success: false,
        error: t("Please verify captcha first."),
      });
      return;
    }

    setStatus({ loading: true, success: false, error: "" });

    try {
      await submitContactForm(formData);
      setStatus({ loading: false, success: true, error: "" });
      setFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        address: "",
        comments: "",
      });
      setIsCaptchaVerified(false); // Reset captcha verification
      router.push(language === "ar" ? "/ar/contact/thank-you" : language === "hi" ? "/hi/contact/thank-you" : language === "es" ? "/es/contact/thank-you" : language === "pt" ? "/pt/contact/thank-you" : language === "fr" ? "/fr/contact/thank-you" : "/contact/thank-you");
    } catch (err: any) {
      setStatus({
        loading: false,
        success: false,
        error: err.message || t("Something went wrong"),
      });
    }
  };

  return (
    <>
      {/* ===== Contact Section ===== */}
      <section className="contact-section">
        <div className="container">
          <div className="row align-items-stretch">
            {/* LEFT SIDE FORM */}
            <div className="col-lg-6 col-md-12 mb-4">
              <div className="contact-form-box h-100">
                <button className="explore-btn-nocursor">
                  <span className="arrow-circle">
                    <i className="fas fa-play"></i>
                  </span>
                  {t("Contact Us")}
                </button>
                <h1>{t("Get in Touch")}</h1>
                <p>
                  {t("Interested to do Business with Us? To Become our Dealer, please send your experience details.")}
                </p>

                {status.success && (
                  <div className="alert alert-success">
                    {t("Message sent successfully!")}
                  </div>
                )}
                {status.error && (
                  <div className="alert alert-danger">{status.error}</div>
                )}

                <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder={t("Name *")}
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                    <input
                      type="text"
                      placeholder={t("Company Name *")}
                      name="company"
                      required
                      value={formData.company}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="email"
                      placeholder={t("Email *")}
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                    />
                    <PhoneInput
                      placeholder={t("Phone *")}
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <textarea
                    placeholder={t("Your Address")}
                    rows={4}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  ></textarea>
                  <textarea
                    placeholder={t("Comments *")}
                    rows={4}
                    name="comments"
                    required
                    value={formData.comments}
                    onChange={handleChange}
                  ></textarea>

                  <div
                    className="mb-4"
                    style={{ display: !isCaptcha ? "none" : "" }}
                  >
                    <Captcha
                      key={status.success ? "reset" : "normal"}
                      onVerify={setIsCaptchaVerified}
                      setIsCaptcha={setIsCaptcha}
                    />
                  </div>

                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={status.loading}
                  >
                    <span className="white-circle">
                      <i className="fa fa-play"></i>
                    </span>
                    {status.loading ? t("Sending...") : t("Submit")}
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT SIDE MAP */}
            <div className="col-lg-6 col-md-12 mb-4">
              <div className="map-box1 h-100">
                <iframe
                  key={country.code}
                  src={resolveMapEmbedSrc(country.google_map_embed_url, country.address, country.code)}
                  allowFullScreen={true}
                  loading="lazy"
                  title={t("Skill Tech Location Map")}
                ></iframe>
              </div>
            </div>
          </div>

          {/* CONTACT CARDS BELOW */}
          <h2 className="visually-hidden">{t("Our Branch Locations")}</h2>
          <div className="branch-cards-grid mt-4">
            {STATIC_BRANCH_CARDS.map((card) => (
              <div key={card.id} className="branch-row-card">
                <div className="branch-row-left">
                  <div className="branch-row-icon">
                    <i className={`fa fa-${card.icon}`}></i>
                  </div>
                  <h2 className="branch-row-title">{t(card.title)}</h2>
                  <p className="branch-row-address">{card.address}</p>

                  <div className="branch-row-meta">
                    {(card.tel || card.mob) && (
                      <p>
                        {card.tel && (
                          <>
                            <strong>{t("Tel:")}</strong>{" "}
                            <span dir="ltr" style={{ whiteSpace: "nowrap" }}>{card.tel}</span>
                          </>
                        )}
                        {card.tel && card.mob && " | "}
                        {card.mob && (
                          <>
                            <strong>{t("Mob:")}</strong>{" "}
                            <span dir="ltr" style={{ whiteSpace: "nowrap" }}>{card.mob}</span>
                          </>
                        )}
                      </p>
                    )}

                    {card.mobileDash && (
                      <p>
                        <strong>{t("Mobile:-")}</strong>{" "}
                        <span dir="ltr">{card.mobileDash}</span>
                      </p>
                    )}

                    <p>
                      <strong>{t("Email: ")}</strong>
                      <a href={`mailto:${card.email}`}>{card.email}</a>
                    </p>

                    {card.workingHours && (
                      <p className="branch-row-hours">
                        <strong>{t("Working Hours:")}</strong>{" "}
                        <span>{t(card.workingHours)}</span>
                      </p>
                    )}
                  </div>

                  <a
                    href={card.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="branch-directions-link"
                  >
                    <i className="fas fa-external-link-alt"></i>
                    <span>{t("Get Directions")}</span>
                  </a>
                </div>

                {card.image ? (
                  <div className="branch-row-media">
                    <img src={card.image} alt={card.title} loading="lazy" />
                  </div>
                ) : (
                  <div
                    className="branch-row-media branch-row-placeholder"
                    aria-hidden="true"
                  >
                    <i className={`fa fa-${card.icon}`}></i>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Global Locations Section */}
      {locations?.length > 0 && (
        <section className="global-locations">
          <div className="container">
            <button className="explore-btn-nocursor">
              <span className="arrow-circle">
                <i className="fas fa-play"></i>
              </span>
              {t("More Directions")}
            </button>
            <h2 className="section-title text-left mb-4">
              {t("Global Offices of Skill Tech")}
            </h2>
            <div className="global-offices-stack">
              {locations.map((loc) => {
                const visual = getGlobalOfficeVisual(loc.country);
                const gccMatch = visual.gccCode
                  ? countries.find((c) => c.code === visual.gccCode)
                  : undefined;
                const officePhone = loc.phone || gccMatch?.phone || gccMatch?.mobile || "";
                const localizedCountry =
                  language === "ar" && loc.country_ar
                    ? loc.country_ar
                    : loc.country;
                const backendImage = loc.image
                  ? loc.image.startsWith("http")
                    ? loc.image
                    : `${MEDIA_BASE_URL.replace(/\/+$/, "")}${loc.image.startsWith("/") ? "" : "/"}${loc.image}`
                  : "";
                const officeImage = backendImage || visual.image;

                return (
                  <div key={loc.id} className="global-office-row-card">
                    <div className="global-office-row-left">
                      <div className="global-office-row-heading">
                        <img
                          src={visual.flag}
                          alt={`${loc.country} flag`}
                          className="global-office-flag"
                        />
                        <h3>{localizedCountry}</h3>
                      </div>

                      <p className="global-office-row-address">
                        {language === "ar" && loc.address_ar
                          ? loc.address_ar
                          : language === "hi"
                          ? loc.address_hi || t(loc.address)
                          : language === "es"
                          ? (loc as any).address_es || t(loc.address)
                          : loc.address}
                      </p>

                      <div className="global-office-row-meta">
                        {officePhone && (
                          <div className="global-office-meta-line">
                            <strong>{language === "en" ? "Tel:-" : t("Tel:")}</strong>{" "}
                            <a href={`tel:${officePhone.replace(/\s+/g, "")}`} dir="ltr">
                              {officePhone}
                            </a>
                          </div>
                        )}
                        {loc.email && (
                          <div className="global-office-meta-line">
                            <strong>{language === "en" ? "Email:-" : t("Email:")}</strong>{" "}
                            <a href={`mailto:${loc.email}`}>{loc.email}</a>
                          </div>
                        )}
                      </div>
                    </div>

                    {officeImage ? (
                      <div className="global-office-row-media">
                        <img
                          src={officeImage}
                          alt={`${loc.country} Office`}
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div
                        className="global-office-row-media global-office-row-placeholder"
                        aria-hidden="true"
                      >
                        <i className="fas fa-building"></i>
                      </div>
                    )}
                  </div>
                );
              })}
              {locations.length === 0 && <p>{t("Loading locations...")}</p>}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
