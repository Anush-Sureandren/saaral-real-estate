
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <section className="flex min-h-screen flex-col items-center justify-center bg-primary px-6 pt-20 text-center text-ivory">

          <p className="mb-6 text-xs uppercase tracking-[0.3em] text-gold">
            Exceptional Spaces. Timeless Investments.
          </p>

          <h1 className="font-display max-w-4xl text-5xl leading-tight md:text-7xl">
            Find Your Place.
            <br />
            Define Your Legacy.
          </h1>

          <div className="my-8 h-px w-16 bg-gold" />

          <p className="max-w-xl text-sm leading-relaxed text-ivory/80 md:text-base">
            Discover exceptional villas and premium lands,
            thoughtfully selected for the life you envision.
          </p>

        </section>
      </main>
    </>
  );
}
