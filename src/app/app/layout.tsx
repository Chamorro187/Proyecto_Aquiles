import { AppChrome } from "@/components/app-chrome";
import { isPro, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/app");
  return (
    <AppChrome user={user} pro={isPro(user)}>
      {children}
    </AppChrome>
  );
}
