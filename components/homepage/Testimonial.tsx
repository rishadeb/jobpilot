import Image from "next/image";

export function Testimonial() {
  return (
    <section className="flex min-h-[500px] items-center justify-center px-6 py-20 text-center sm:px-12">
      <figure className="mx-auto max-w-5xl">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">
          Success Stories
        </p>
        <blockquote className="mt-8 text-3xl font-medium leading-[1.42] tracking-[-0.02em] text-testimonial-text sm:text-4xl">
          “I used to spend my evenings copy-pasting resumes. Now I open my
          dashboard to see interviews waiting. It feels like cheating. Had 3
          offers on the table simultaneously.”
        </blockquote>
        <figcaption className="mt-8 flex items-center justify-center gap-3 text-left">
          <Image
            src="/images/user-icon.png"
            alt="Tom Wilson"
            width={64}
            height={64}
            className="size-14 rounded-lg"
          />
          <div>
            <p className="text-base font-semibold text-text-black">Tom Wilson</p>
            <p className="mt-1 text-sm text-text-secondary">Junior Developer</p>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
