import Link from "next/link";
export default function Missing() {
  return (
    <main>
      <section>
        <small>404</small>
        <h1>Page not found</h1>
        <Link className="btn" href="/">
          Return home
        </Link>
      </section>
    </main>
  );
}
