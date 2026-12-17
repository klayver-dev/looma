import { SettingsMenu } from "@/components/settings/settings-menu";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 bg-panel max-lg:flex-col">
      <SettingsMenu />
      <div className="min-w-0 flex-1 border-t border-line bg-page lg:mt-2.5 lg:rounded-tl-[22px] lg:border-l">
        {children}
      </div>
    </div>
  );
}
