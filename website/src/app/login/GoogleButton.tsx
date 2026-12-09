/**
 * Starts app-mediated Google OAuth on the website origin so the consent screen
 * names evolutionstables.nz rather than the Supabase project host.
 */
import Image from 'next/image'

export default function GoogleButton({ returnPath }: { returnPath: string }) {
  return (
    <form action="/api/auth/google" method="get">
      <input type="hidden" name="next" value={returnPath} />
      <button
        type="submit"
        className="label-action flex min-h-11 w-full items-center justify-center gap-3 rounded-pill border border-border bg-canvas px-6 py-3 text-heading transition-colors duration-hover hover:border-edge hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        <Image
          src="/brand/providers/google-g.svg"
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
          className="size-[18px] object-contain"
        />
        <span>Continue with Google</span>
      </button>
    </form>
  )
}
