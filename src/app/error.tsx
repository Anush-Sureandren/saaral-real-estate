"use client";
export default function Failure() {
  return (
    <section role="alert">
      <h1>We couldn’t load this page.</h1>
      <button className="btn" onClick={() => location.reload()}>
        Retry
      </button>
    </section>
  );
}
