import type { Metadata } from "next";
import { HomeEditor } from "@/components/admin/home-editor";
import { PageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/session";
import { listSiteImages } from "@/lib/cms/programs";
import { getHomeContentForEdit } from "@/lib/home";

export const metadata: Metadata = { title: "Homepage" };

// Per-user and behind sign-in: allowed to block (see the CMS layout).
export const instant = false;

export default async function HomepagePage() {
  await requireUser();
  const [{ content, updatedAt }, images] = await Promise.all([getHomeContentForEdit(), listSiteImages()]);
  return (
    <div className="mx-auto max-w-[100rem]">
      <PageHeader eyebrow="Content" title="Homepage" description="Edit the words and photos on your home page. Programs, testimonials, articles, and ads are managed in their own sections." />
      <HomeEditor initial={content} updatedAt={updatedAt} images={images} />
    </div>
  );
}
