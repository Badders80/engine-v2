/**
 * Starts app-mediated Google OAuth on the website origin so the consent screen
 * names evolutionstables.nz rather than the Supabase project host.
 */
export default function GoogleButton({ returnPath }: { returnPath: string }) {
  return (
    <form action="/api/auth/google" method="get">
      <input type="hidden" name="next" value={returnPath} />
      <button
        type="submit"
        className="label-action min-h-11 inline-flex w-full items-center justify-center rounded-pill border border-border bg-raised px-6 py-3 text-heading transition duration-hover hover:border-edge focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        Continue with Google
      </button>
    </form>
  )
}
