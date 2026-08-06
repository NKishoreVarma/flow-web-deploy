import Footer from "@/components/Footer";
import AmbientField from "@/components/AmbientField";

// Shared shell for the quiet routes. A calm, always-drifting ambient particle
// field sits behind the content so the pages feel alive — the same motif as
// home, dialed way down. The stillness is still the design; this is just breath.
export default function QuietLayout({ children }) {
  return (
    <div className="min-h-screen">
      <AmbientField />
      <main className="relative z-10 mx-auto max-w-4xl px-6 pt-32 pb-8 sm:px-10 sm:pt-40">
        {children}
      </main>
      <Footer />
    </div>
  );
}
