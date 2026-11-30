import ProjectDetail from "./ProjectDetail/ProjectDetail";
import type { Locale } from "@/i18n/locales";

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  return [];
}

type PageProps = {
  params: Promise<{
    locale: Locale;
    id: string;
  }>;
};

export default async function ProjectPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="overflow-hidden">
      <ProjectDetail projectId={id} />
    </div>
  );
}
