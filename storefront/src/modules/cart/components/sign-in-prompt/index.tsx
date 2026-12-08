import LocalizedClientLink from "@modules/common/components/localized-client-link"

// A single line under the items rather than a block above them: most buyers
// check out as a guest, and the cart should open on what they are buying.
const SignInPrompt = () => {
  return (
    <p className="text-sm text-brand-800/80 px-1">
      Heb je al een account?{" "}
      <LocalizedClientLink
        href="/account"
        className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
        data-testid="sign-in-button"
      >
        Log in
      </LocalizedClientLink>{" "}
      om sneller af te rekenen.
    </p>
  )
}

export default SignInPrompt
