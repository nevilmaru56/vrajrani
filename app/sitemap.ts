import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const routes = ["", "/services", "/odoo", "/ai", "/about", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${site.url}${route}`,
    priority: route === "" ? 1 : 0.7,
  }));
}
