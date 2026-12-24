import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicPageBySlug } from "@/lib/api/public";

async function CmsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);
  if (!page) {
    notFound();
  }

  return (
    <article className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {page.title}
        </h1>
        <div
          className="mt-8 space-y-4 text-base leading-relaxed text-slate-700 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </article>
  );
}

export default function DynamicCmsPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16">
          <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <CmsPageContent params={props.params} />
    </Suspense>
  );
}
