import Navbar from "./navbar/Navbar";
import LightRays from "@/components/ui/LightRays";

export default function Header() {
  return (
    <header className="fixed top-2 left-0 right-0 z-50 p-4 lg:px-8">

      <Navbar />
    </header>
  );
}
