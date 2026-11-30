import { continueWithGoogleAction } from './actions'

/**
 * Starts Google OAuth from a native form post so the browser never needs a
 * client bundle: the server action builds the absolute callback URL from the
 * request headers and redirects to Supabase's hosted OAuth start.
 */
export default function GoogleButton({ returnPath }: { returnPath: string }) {
  return (
    <form action={continueWithGoogleAction}>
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
