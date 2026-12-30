import type { MetadataRoute } from "next";
import { INDUSTRIES, PRODUCTS } from "@/lib/data";

const SITE_URL = "https://orbitronsciechem.com";

// Products and industries come from lib/data.ts, so new ones are added here automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/products", "/solutions", "/infrastructure", "/about", "/contact"];
  const products = PRODUCTS.map((product) => `/products/${product.slug}`);
  const industries = INDUSTRIES.map((industry) => `/industries/${industry.slug}`);
  return [...pages, ...industries, ...products].map((path) => ({ url: `${SITE_URL}${path}` }));
}
