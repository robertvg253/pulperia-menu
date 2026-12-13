import { menuConfig } from "@/config/menu";
import { MenuExperience } from "@/components/MenuExperience";

export default function HomePage() {
  return <MenuExperience config={menuConfig} />;
}
