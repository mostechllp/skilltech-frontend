"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { submitContactForm, fetchGlobalLocations, fetchBranchLocations } from "@/lib/api";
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

type OfficeHours = {
  timeLabel: string;
  daysRange: string;
  timeRange: string;
  closedDay: string;
};

export type DaySchedule = {
  day: string;
  time: string;
  isClosed?: boolean;
};

export type GlobalOfficeMeta = {
  tabLabel: string;
  subtitle: string;
  officeTitle: string;
  mapImage: string;
  gccCode?: string;
  hours: OfficeHours;
  dailySchedule: DaySchedule[];
};

const GLOBAL_OFFICE_META_LIST: Array<{ match: string; meta: GlobalOfficeMeta }> = [
  {
    match: "china",
    meta: {
      tabLabel: "China",
      subtitle: "Manufacturing & Sourcing Hub",
      officeTitle: "Ningbo Office",
      mapImage: "/images/maps/china.webp",
      hours: {
        timeLabel: "Local time",
        daysRange: "Monday - Saturday",
        timeRange: "09:00 AM - 06:00 PM",
        closedDay: "Sunday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "9:00 AM to 6:00 PM" },
        { day: "Tuesday", time: "9:00 AM to 6:00 PM" },
        { day: "Wednesday", time: "9:00 AM to 6:00 PM" },
        { day: "Thursday", time: "9:00 AM to 6:00 PM" },
        { day: "Friday", time: "9:00 AM to 6:00 PM" },
        { day: "Saturday", time: "9:00 AM to 6:00 PM" },
        { day: "Sunday", time: "Closed", isClosed: true },
      ],
    },
  },
  {
    match: "united kingdom",
    meta: {
      tabLabel: "UK",
      subtitle: "European Regional Office",
      officeTitle: "Northampton Office",
      mapImage: "/images/maps/uk.webp",
      hours: {
        timeLabel: "Branch schedule · Local time",
        daysRange: "Monday - Saturday",
        timeRange: "10:00 AM - 06:00 PM",
        closedDay: "Sunday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "10:00 AM to 6:00 PM" },
        { day: "Tuesday", time: "10:00 AM to 6:00 PM" },
        { day: "Wednesday", time: "10:00 AM to 6:00 PM" },
        { day: "Thursday", time: "10:00 AM to 6:00 PM" },
        { day: "Friday", time: "10:00 AM to 6:00 PM" },
        { day: "Saturday", time: "10:00 AM to 6:00 PM" },
        { day: "Sunday", time: "Closed", isClosed: true },
      ],
    },
  },
  {
    match: "india",
    meta: {
      tabLabel: "India",
      subtitle: "South Asia Regional Operations Hub",
      officeTitle: "Kerala Regional Office",
      mapImage: "/images/maps/india.webp",
      hours: {
        timeLabel: "Local time",
        daysRange: "Monday - Saturday",
        timeRange: "09:00 AM - 06:00 PM",
        closedDay: "Sunday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "9:00 AM to 6:00 PM" },
        { day: "Tuesday", time: "9:00 AM to 6:00 PM" },
        { day: "Wednesday", time: "9:00 AM to 6:00 PM" },
        { day: "Thursday", time: "9:00 AM to 6:00 PM" },
        { day: "Friday", time: "9:00 AM to 6:00 PM" },
        { day: "Saturday", time: "9:00 AM to 6:00 PM" },
        { day: "Sunday", time: "Closed", isClosed: true },
      ],
    },
  },
  {
    match: "uzbekistan",
    meta: {
      tabLabel: "Uzbekistan",
      subtitle: "Central Asia Regional Office",
      officeTitle: "Tashkent Office",
      mapImage: "/images/maps/uzbekistan.webp",
      hours: {
        timeLabel: "UAE time",
        daysRange: "Monday - Saturday",
        timeRange: "09:00 AM - 09:30 PM",
        closedDay: "Sunday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "9:00 AM to 9:30 PM" },
        { day: "Tuesday", time: "9:00 AM to 9:30 PM" },
        { day: "Wednesday", time: "9:00 AM to 9:30 PM" },
        { day: "Thursday", time: "9:00 AM to 9:30 PM" },
        { day: "Friday", time: "9:00 AM to 9:30 PM" },
        { day: "Saturday", time: "9:00 AM to 9:30 PM" },
        { day: "Sunday", time: "Closed", isClosed: true },
      ],
    },
  },
  {
    match: "oman",
    meta: {
      tabLabel: "Oman",
      subtitle: "Oman Regional Operations Hub",
      officeTitle: "Muscat Office",
      mapImage: "/images/maps/oman.webp",
      gccCode: "om",
      hours: {
        timeLabel: "Local time",
        daysRange: "Saturday - Thursday",
        timeRange: "09:00 AM - 10:00 PM",
        closedDay: "Friday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "9:00 AM to 10:00 PM" },
        { day: "Tuesday", time: "9:00 AM to 10:00 PM" },
        { day: "Wednesday", time: "9:00 AM to 10:00 PM" },
        { day: "Thursday", time: "9:00 AM to 10:00 PM" },
        { day: "Friday", time: "Closed", isClosed: true },
        { day: "Saturday", time: "9:00 AM to 10:00 PM" },
        { day: "Sunday", time: "9:00 AM to 10:00 PM" },
      ],
    },
  },
  {
    match: "bahrain",
    meta: {
      tabLabel: "Bahrain",
      subtitle: "Bahrain Regional Operations Hub",
      officeTitle: "Manama Office",
      mapImage: "/images/maps/bahrain.webp",
      gccCode: "bh",
      hours: {
        timeLabel: "Local time",
        daysRange: "Saturday - Thursday",
        timeRange: "09:00 AM - 10:00 PM",
        closedDay: "Friday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "9:00 AM to 10:00 PM" },
        { day: "Tuesday", time: "9:00 AM to 10:00 PM" },
        { day: "Wednesday", time: "9:00 AM to 10:00 PM" },
        { day: "Thursday", time: "9:00 AM to 10:00 PM" },
        { day: "Friday", time: "Closed", isClosed: true },
        { day: "Saturday", time: "9:00 AM to 10:00 PM" },
        { day: "Sunday", time: "9:00 AM to 10:00 PM" },
      ],
    },
  },
  {
    match: "saudi",
    meta: {
      tabLabel: "Saudi Arabia",
      subtitle: "KSA Regional Operations Hub",
      officeTitle: "Riyadh Showroom & Office",
      mapImage: "/images/maps/saudi-arabia.webp",
      gccCode: "sa",
      hours: {
        timeLabel: "Local time",
        daysRange: "Saturday - Thursday",
        timeRange: "08:00 AM - 06:00 PM",
        closedDay: "Friday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "8:00 AM to 6:00 PM" },
        { day: "Tuesday", time: "8:00 AM to 6:00 PM" },
        { day: "Wednesday", time: "8:00 AM to 6:00 PM" },
        { day: "Thursday", time: "8:00 AM to 6:00 PM" },
        { day: "Friday", time: "Closed", isClosed: true },
        { day: "Saturday", time: "8:00 AM to 6:00 PM" },
        { day: "Sunday", time: "8:00 AM to 6:00 PM" },
      ],
    },
  },
  {
    match: "qatar",
    meta: {
      tabLabel: "Qatar",
      subtitle: "Qatar Regional Operations Hub",
      officeTitle: "Doha Showroom & Office",
      mapImage: "/images/maps/qatar.webp",
      gccCode: "qa",
      hours: {
        timeLabel: "Local time",
        daysRange: "Saturday - Thursday",
        timeRange: "08:00 AM - 08:00 PM",
        closedDay: "Friday: Closed",
      },
      dailySchedule: [
        { day: "Monday", time: "8:00 AM to 8:00 PM" },
        { day: "Tuesday", time: "8:00 AM to 8:00 PM" },
        { day: "Wednesday", time: "8:00 AM to 8:00 PM" },
        { day: "Thursday", time: "8:00 AM to 8:00 PM" },
        { day: "Friday", time: "Closed", isClosed: true },
        { day: "Saturday", time: "8:00 AM to 8:00 PM" },
        { day: "Sunday", time: "8:00 AM to 8:00 PM" },
      ],
    },
  },
];

function getGlobalOfficeMeta(countryName: string): GlobalOfficeMeta {
  const lower = (countryName || "").toLowerCase();
  const found = GLOBAL_OFFICE_META_LIST.find((item) => lower.includes(item.match));
  if (found) return found.meta;
  return {
    tabLabel: countryName,
    subtitle: "Regional Office",
    officeTitle: `${countryName} Office`,
    mapImage: "",
    hours: {
      timeLabel: "Local time",
      daysRange: "Monday - Saturday",
      timeRange: "09:00 AM - 06:00 PM",
      closedDay: "Sunday: Closed",
    },
    dailySchedule: [
      { day: "Monday", time: "9:00 AM to 6:00 PM" },
      { day: "Tuesday", time: "9:00 AM to 6:00 PM" },
      { day: "Wednesday", time: "9:00 AM to 6:00 PM" },
      { day: "Thursday", time: "9:00 AM to 6:00 PM" },
      { day: "Friday", time: "9:00 AM to 6:00 PM" },
      { day: "Saturday", time: "9:00 AM to 6:00 PM" },
      { day: "Sunday", time: "Closed", isClosed: true },
    ],
  };
}

export default function ContactClient() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const { country, countryCode, countries } = useCountry();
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
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);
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

  useEffect(() => {
    if (!locations || locations.length === 0) return;
    const gccMatched = locations.find(
      (loc) => getGlobalOfficeMeta(loc.country).gccCode === countryCode
    );
    if (gccMatched) {
      setSelectedLocationId(gccMatched.id);
    } else if (!selectedLocationId || !locations.some((loc) => loc.id === selectedLocationId)) {
      setSelectedLocationId(locations[0].id);
    }
  }, [locations, countryCode]);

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
          <div className="row contact-cards mt-4">
            {branchLocations.map((loc) => (
              <div key={loc.id} className="col-md-4 mb-4">
                <div className="contact-card h-100">
                  <i className={`fa fa-${loc.icon || "store"}`}></i>
                  <h2>
                    {language === "ar" && loc.title_ar
                      ? loc.title_ar
                      : language === "hi"
                      ? (loc.title_hi || t(loc.title))
                      : language === "es"
                      ? ((loc as any).title_es || t(loc.title))
                      : language === "pt"
                      ? ((loc as any).title_pt || t(loc.title))
                      : language === "fr"
                      ? ((loc as any).title_fr || t(loc.title))
                      : language === "ru"
                      ? ((loc as any).title_ru || t(loc.title))
                      : loc.title}
                  </h2>
                  <p style={{ whiteSpace: "pre-line" }}>
                    {language === "ar" && loc.address_ar
                      ? loc.address_ar
                      : language === "hi"
                      ? (loc.address_hi || t(loc.address))
                      : language === "es"
                      ? ((loc as any).address_es || t(loc.address))
                      : language === "pt"
                      ? ((loc as any).address_pt || t(loc.address))
                      : language === "fr"
                      ? ((loc as any).address_fr || t(loc.address))
                      : language === "ru"
                      ? ((loc as any).address_ru || t(loc.address))
                      : loc.address}
                  </p>
                  
                  {(loc.tel1 || loc.tel2 || loc.email || (language === "ar" ? loc.working_hours_ar : loc.working_hours)) && (
                    <p>
                      {loc.tel1 && (
                        <>
                          <strong>{t("Tel:")}</strong>{" "}
                          <span dir="ltr" style={{ whiteSpace: "nowrap" }}>{loc.tel1}</span>
                        </>
                      )}
                      {loc.tel1 && loc.tel2 && " | "}
                      {loc.tel2 && (
                        <>
                          <strong>{t("Mob:")}</strong>{" "}
                          <span dir="ltr" style={{ whiteSpace: "nowrap" }}>{loc.tel2}</span>
                        </>
                      )}
                      {(loc.tel1 || loc.tel2) && <br />}
                      
                      {loc.email && (
                        <>
                          <strong>{t("Email: ")}</strong>{loc.email} <br />
                        </>
                      )}
                      
                      {(language === "ar" ? loc.working_hours_ar : loc.working_hours) && (
                        <>
                          <br />
                          <strong>{t("Working Hours:")}</strong>{" "}
                          <span>
                            {language === "ar"
                              ? loc.working_hours_ar
                              : language === "hi"
                              ? (loc.working_hours_hi || t(loc.working_hours))
                              : language === "es"
                              ? ((loc as any).working_hours_es || t(loc.working_hours))
                              : language === "pt"
                              ? ((loc as any).working_hours_pt || t(loc.working_hours))
                              : language === "fr"
                              ? ((loc as any).working_hours_fr || t(loc.working_hours))
                              : language === "ru"
                              ? ((loc as any).working_hours_ru || t(loc.working_hours))
                              : loc.working_hours}
                          </span>
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Global Locations Section */}
      {locations?.length > 0 && (() => {
        const activeLoc =
          locations.find((loc) => loc.id === selectedLocationId) || locations[0];
        const activeMeta = getGlobalOfficeMeta(activeLoc.country);
        const gccCountryMatch = activeMeta.gccCode
          ? countries.find((c) => c.code === activeMeta.gccCode)
          : undefined;
        const officePhone = activeLoc.phone || gccCountryMatch?.phone || "";

        const getLocalizedField = (loc: any, field: "country" | "address") => {
          const base = loc[field] || "";
          if (field === "address") {
            // Keep address in original English across all languages (including Russian)
            return base;
          }
          if (language === "ar") return loc[`${field}_ar`] || base;
          if (language === "hi") return loc[`${field}_hi`] || t(base);
          if (language === "es") return loc[`${field}_es`] || t(base);
          if (language === "pt") return loc[`${field}_pt`] || t(base);
          if (language === "fr") return loc[`${field}_fr`] || t(base);
          if (language === "ru") return loc[`${field}_ru`] || t(base);
          return base;
        };

        const activeCountryTitle = getLocalizedField(activeLoc, "country");
        const activeAddress = getLocalizedField(activeLoc, "address");

        return (
          <section className="global-locations">
            <div className="container">
              <div className="global-offices-header">
                <button className="explore-btn-nocursor">
                  <span className="arrow-circle">
                    <i className="fas fa-play"></i>
                  </span>
                  {t("More Directions")}
                </button>
                <h2 className="section-title text-left mb-3">
                  {t("Global Offices of Skill Tech")}
                </h2>
              </div>

              {/* Country Pill Tabs */}
              <div className="global-offices-tabs-wrap">
                <div className="global-offices-tabs" role="tablist" aria-label="Global Offices">
                  {locations.map((loc) => {
                    const meta = getGlobalOfficeMeta(loc.country);
                    const isActive = loc.id === activeLoc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`global-office-tab ${isActive ? "active" : ""}`}
                        onClick={() => setSelectedLocationId(loc.id)}
                      >
                        {t(meta.tabLabel)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Office Showcase Card */}
              <div className="global-office-showcase">
                <div className="global-office-showcase-head">
                  <div>
                    <h3 className="global-office-country-title">{activeCountryTitle}</h3>
                    <p className="global-office-country-subtitle">
                      {t(activeMeta.subtitle)}
                    </p>
                  </div>
                  {activeLoc.map_link && (
                    <a
                      href={activeLoc.map_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="global-office-directions-btn"
                    >
                      <i className="fas fa-directions"></i>
                      <span>{t("Get Directions")}</span>
                    </a>
                  )}
                </div>

                <div className="global-office-grid">
                  {/* Left: 3D Country Map */}
                  <div className="global-office-map-panel">
                    {activeMeta.mapImage ? (
                      <img
                        src={activeMeta.mapImage}
                        alt={`${activeCountryTitle} 3D Map`}
                        className="global-office-map-img"
                      />
                    ) : activeLoc.map_iframe ? (
                      <div
                        className="global-office-map-iframe"
                        dangerouslySetInnerHTML={{ __html: activeLoc.map_iframe }}
                      />
                    ) : null}
                  </div>

                  {/* Right: Office Details + Business Hours */}
                  <div className="global-office-details-col">
                    <div className="global-office-info-card">
                      <h4 className="global-office-title">
                        {t(activeMeta.officeTitle)}
                      </h4>

                      <div className="global-office-meta-list">
                        <div className="global-office-meta-item">
                          <span className="global-office-icon">
                            <i className="fas fa-map-marker-alt"></i>
                          </span>
                          <span className="global-office-text">{activeAddress}</span>
                        </div>

                        {officePhone && (
                          <div className="global-office-meta-item">
                            <span className="global-office-icon">
                              <i className="fas fa-phone-alt"></i>
                            </span>
                            <a
                              href={`tel:${officePhone.replace(/[^+\d]/g, "")}`}
                              className="global-office-link"
                              dir="ltr"
                            >
                              {officePhone}
                            </a>
                          </div>
                        )}

                        {activeLoc.email && (
                          <div className="global-office-meta-item">
                            <span className="global-office-icon">
                              <i className="far fa-envelope"></i>
                            </span>
                            <a
                              href={`mailto:${activeLoc.email}`}
                              className="global-office-link"
                            >
                              {activeLoc.email}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="global-office-hours-card">
                      <div className="global-office-hours-head">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <i className="far fa-clock"></i>
                          <span>{t("BUSINESS HOURS")}</span>
                        </div>
                        {activeMeta.hours.timeLabel && (
                          <span className="global-office-timezone-pill">
                            {t(activeMeta.hours.timeLabel)}
                          </span>
                        )}
                      </div>

                      <div className="global-office-schedule-list">
                        {activeMeta.dailySchedule.map((item, idx) => (
                          <div
                            key={idx}
                            className={`global-office-schedule-row ${item.isClosed ? "is-closed" : ""}`}
                          >
                            <span className="schedule-day">{t(item.day)}</span>
                            <span
                              className="schedule-time"
                              dir={item.isClosed ? undefined : "ltr"}
                            >
                              {item.isClosed ? (
                                <span className="closed-badge">{t("Closed")}</span>
                              ) : (
                                item.time
                              )}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="global-office-hours-footer">
                        <div className="global-office-support-badge">
                          <span className="support-dot"></span>
                          <span>{t("24 × 7 Support")}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })()}
    </>
  );
}
