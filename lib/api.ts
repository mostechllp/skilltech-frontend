const ENV_API_ORIGIN = process.env.NEXT_PUBLIC_API_URL
  ?.trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const IS_PRODUCTION = typeof window !== 'undefined' 
  ? !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1')
  : process.env.NODE_ENV === 'production';

const DEFAULT_ORIGIN = IS_PRODUCTION
  ? "https://app.skilltechonline.com"
  : "http://127.0.0.1:8000";

const RESOLVED_ORIGIN = ENV_API_ORIGIN || DEFAULT_ORIGIN;

export const API_BASE_URL = `${RESOLVED_ORIGIN}/api`;

export const MEDIA_BASE_URL = IS_PRODUCTION || ENV_API_ORIGIN
  ? RESOLVED_ORIGIN
  : `${RESOLVED_ORIGIN}/`;

export async function fetchMainCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/maincategories/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.warn("fetchMainCategories error (backend may be offline):", error);
    return [];
  }
}

export async function fetchCategories(showInHome?: boolean, showInExploreHome?: boolean, showInFooter?: boolean) {
  let url = `${API_BASE_URL}/categories/`;
  const params = new URLSearchParams();
  
  if (showInHome !== undefined) {
    params.append('show_in_home', showInHome.toString());
  }
  if (showInExploreHome !== undefined) {
    params.append('show_in_explore_home', showInExploreHome.toString());
  }
  if (showInFooter !== undefined) {
    params.append('show_in_footer', showInFooter.toString());
  }
  
  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  console.log(url,'checkingurl')

  // Cache for 1 hour (3600 seconds)
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function fetchCategoryBySlug(slug: string) {
  const res = await fetch(`${API_BASE_URL}/categories/${slug}/`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchSubCategoriesByCategory(categorySlug: string) {
    const res = await fetch(`${API_BASE_URL}/subcategories/?category_slug=${categorySlug}`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error("Failed to fetch subcategories");
    return res.json();
}

export async function fetchSubCategoryBySlug(slug: string) {
    const res = await fetch(`${API_BASE_URL}/subcategories/${slug}/`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
}


export async function fetchProducts(showInHome?: boolean, page: number = 1, category_slug?: string) {
  const params = new URLSearchParams();
  if (showInHome !== undefined) {
    params.append('show_in_home', showInHome.toString());
  }
  if (!showInHome) {
    params.append('page', page.toString());
  }
  if (category_slug) {
    params.append('category_slug', category_slug);
  }
  
  const url = `${API_BASE_URL}/products/?${params.toString()}`;
  const res = await fetch(url, { next: { revalidate: 60 } }); 
  if (!res.ok) {
    console.error(`Failed to fetch products at ${url}: ${res.status} ${res.statusText}`);
    try {
        const text = await res.text();
        console.error("Response body:", text);
    } catch (e) {
        console.error("Could not read response body");
    }
    throw new Error("Failed to fetch products");
  }
  const data = await res.json();
  
  if (showInHome) {
      return data.results || data;
  }
  return data;
}

export async function fetchProductsBySubCategory(subcategorySlug: string, page: number = 1, arm?: string) {
  let url = `${API_BASE_URL}/products/?subcategory_slug=${subcategorySlug}&page=${page}`;
  if (arm) {
    url += `&arm=${arm}`;
  }
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`Failed to fetch products for subcategory ${subcategorySlug} at ${url}: ${res.status} ${res.statusText}`);
    try {
        const text = await res.text();
        console.error("Response body:", text);
    } catch (e) {
        console.error("Could not read response body");
    }
    throw new Error("Failed to fetch products");
  }
  return res.json();
}

export async function searchProducts(query: string, page: number = 1) {
  const res = await fetch(`${API_BASE_URL}/products/?search=${encodeURIComponent(query)}&page=${page}`, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error("Failed to search products");
  return res.json();
}

export async function searchProductsPopup(query: string) {
  const res = await fetch(`${API_BASE_URL}/products/?search=${encodeURIComponent(query)}&limit=4`, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error("Failed to search products");
  const data = await res.json();
  return data.results || data;
}

export async function submitEnquiry(slug: string, data: any) {
    const res = await fetch(`${API_BASE_URL}/products/${slug}/enquire/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to submit enquiry");
    }
    return res.json();
}

export async function submitContactForm(data: any) {
    const res = await fetch(`${API_BASE_URL}/contact/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to submit contact form");
    }
    return res.json();
}

export async function submitServiceBooking(data: any) {
    const res = await fetch(`${API_BASE_URL}/service-booking/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to submit service booking");
    }
    return res.json();
}

export async function fetchProductBySlug(slug: string) {
  let res = await fetch(`${API_BASE_URL}/products/${slug}/`, { next: { revalidate: 60 } });
  if (res.ok) return res.json();

  // If slug uses new category "floor-stands-cart", fallback to DB slug_path with "floor-stands"
  if (slug.startsWith("floor-stands-cart/")) {
    const fallbackSlug = slug.replace("floor-stands-cart/", "floor-stands/");
    res = await fetch(`${API_BASE_URL}/products/${fallbackSlug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  // If slug uses new category "led-tv", fallback to DB slug_path with "tv"
  if (slug.startsWith("led-tv/")) {
    const fallbackSlug = slug.replace("led-tv/", "tv/");
    res = await fetch(`${API_BASE_URL}/products/${fallbackSlug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  // Fallback for opposite case if needed
  if (slug.startsWith("floor-stands/")) {
    const fallbackSlug = slug.replace("floor-stands/", "floor-stands-cart/");
    res = await fetch(`${API_BASE_URL}/products/${fallbackSlug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  if (slug.startsWith("tv/")) {
    const fallbackSlug = slug.replace("tv/", "led-tv/");
    res = await fetch(`${API_BASE_URL}/products/${fallbackSlug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  // Fallback: try matching by the product's own slug (last segment)
  const productOnlySlug = slug.split("/").pop();
  if (productOnlySlug && productOnlySlug !== slug) {
    res = await fetch(`${API_BASE_URL}/products/${productOnlySlug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  console.warn(`fetchProductBySlug not found for: ${slug} (${res.status} ${res.statusText})`);
  return null;
}

export async function fetchBanners() {
  try {
    const res = await fetch(`${API_BASE_URL}/homepage-banners/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("fetchBanners error:", error);
    return [];
  }
}

export async function fetchOffers() {
  try {
    const res = await fetch(`${API_BASE_URL}/offers/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("fetchOffers error:", error);
    return [];
  }
}

export async function fetchClients() {
  try {
    const res = await fetch(`${API_BASE_URL}/clients/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("fetchClients error:", error);
    return [];
  }
}

export async function fetchProjects() {
  try {
    const res = await fetch(`${API_BASE_URL}/projects/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("fetchProjects error:", error);
    return [];
  }
}

export async function fetchSEO(page: string) {
  const res = await fetch(`${API_BASE_URL}/seo/${page}/`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchCatalogues() {
  const res = await fetch(`${API_BASE_URL}/catalogues/`);
  if (!res.ok) throw new Error("Failed to fetch catalogues");
  return res.json();
}

export async function fetchCertificates() {
  const res = await fetch(`${API_BASE_URL}/certificates/`);
  if (!res.ok) throw new Error("Failed to fetch certificates");
  return res.json();
}

export async function fetchGallery(categorySlug?: string) {
  const url = categorySlug 
    ? `${API_BASE_URL}/gallery/?category_slug=${categorySlug}`
    : `${API_BASE_URL}/gallery/`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch gallery images");
  return res.json();
}

export async function fetchPageBanner(pageName: string) {
  const res = await fetch(`${API_BASE_URL}/page-banners/${pageName}/`);
  // If 404, it might just mean no banner is set up for this page yet.
  if (!res.ok) return null;
  return res.json();
}

export async function fetchBlogPosts() {
  const res = await fetch(`${API_BASE_URL}/blogs/`);
  if (!res.ok) throw new Error("Failed to fetch blog posts");
  return res.json();
}

export async function fetchBlogBySlug(slug: string) {
  const cleanSlug = slug.replace(/^\/(ar|hi)\//, "").replace(/^(ar|hi)\//, "").split("/").filter(Boolean).pop() || slug;
  let res = await fetch(`${API_BASE_URL}/blogs/${cleanSlug}/`, { next: { revalidate: 60 } });
  if (res.ok) return res.json();

  if (cleanSlug !== slug) {
    res = await fetch(`${API_BASE_URL}/blogs/${slug}/`, { next: { revalidate: 60 } });
    if (res.ok) return res.json();
  }

  console.warn(`fetchBlogBySlug not found for: ${slug} (${res.status} ${res.statusText})`);
  return null;
}


export async function fetchSiteSettings() {
  const res = await fetch(`${API_BASE_URL}/settings/`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchServices() {
  try {
    const res = await fetch(`${API_BASE_URL}/services/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.warn("fetchServices error (backend may be offline):", error);
    return [];
  }
}

export async function fetchServiceFaqs(serviceId?: number) {
  try {
    const url = `${API_BASE_URL}/service-faqs/`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.warn("fetchServiceFaqs error (backend may be offline):", error);
    return [];
  }
}

export async function submitCareerApplication(data: FormData) {
    const res = await fetch(`${API_BASE_URL}/career-applications/`, {
        method: 'POST',
        body: data, 
        // Do not set Content-Type header when sending FormData, let browser set it with boundary
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(JSON.stringify(errorData) || "Failed to submit application");
    }
    return res.json();
}

export async function submitQuoteRequest(data: FormData) {
    const res = await fetch(`${API_BASE_URL}/quote-request/`, {
        method: 'POST',
        body: data,
        // Do not set Content-Type header when sending FormData, let browser set it with boundary
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const message = errorData.detail || errorData.message || (typeof errorData === 'object' ? Object.values(errorData).flat().join(', ') : '') || "Failed to submit quote request";
        throw new Error(message);
    }
    return res.json();
}

export async function fetchCareerPositions() {
  const res = await fetch(`${API_BASE_URL}/career-positions/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch career positions");
  return res.json();
}

export async function fetchGlobalLocations() {
  const res = await fetch(`${API_BASE_URL}/global-locations/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch global locations");
  return res.json();
}

export async function fetchStatistics() {
  const res = await fetch(`${API_BASE_URL}/statistics/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch statistics");
  return res.json();
}

export async function fetchServiceStatistics() {
  const res = await fetch(`${API_BASE_URL}/service-statistics/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch service statistics");
  return res.json();
}

export async function fetchSitemapData() {
  const res = await fetch(`${API_BASE_URL}/sitemap-data/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch sitemap data");
  return res.json();
}

export async function fetchNewsPost(page: number = 1){
  const res = await fetch(`${API_BASE_URL}/newspost/?page=${page}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch newspost data");
  return res.json();
}

export async function fetchArms(){
  const res=await fetch(`${API_BASE_URL}/arms/`)
  if(!res.ok) throw new Error("Failed to fetch arms data")
    return res.json()
}

export async function fetchBranchLocations() {
  const res = await fetch(`${API_BASE_URL}/branch-locations/`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error("Failed to fetch branch locations");
  return res.json();
}

export async function fetchCountrySettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/country-settings/`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results || [];
  } catch {
    return [];
  }
}