import SettingsLayout from "@/components/settings/SettingsLayout";
import { Metadata } from "next";
import DisplaySettings from "@/components/settings/DisplaySettings";
import HomepageSettings from "@/components/settings/HomepageSettings";
import CacheSettings from "@/components/settings/CacheSettings";
import NavbarSettings from "@/components/settings/NavbarSettings";
import AnnouncementSettings from "@/components/settings/AnnouncementSettings";

export const metadata: Metadata = {
  title: "Settings",
  description: "Customize your YouTube Playlist Analyzer preferences",
};

export default function SettingsPage() {
  return (
    <SettingsLayout
      sections={[
        { title: "Display", content: <DisplaySettings /> },
        { title: "Homepage", content: <HomepageSettings /> },
        { title: "Cache", content: <CacheSettings /> },
        { title: "Navigation", content: <NavbarSettings /> },
        { title: "Notifications", content: <AnnouncementSettings /> },
      ]}
    />
  );
}
