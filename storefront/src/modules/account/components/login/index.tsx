"use client"

import { useActionState } from "react"

import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import Input from "@modules/common/components/input"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { login } from "@lib/data/customer"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="max-w-sm w-full flex flex-col items-center"
      data-testid="login-page"
    >
      <h1 className="text-large-semi uppercase mb-6">Welkom terug</h1>
      <p className="text-center text-base-regular text-ui-fg-base mb-8">
        Log in om je bestellingen, adressen en gegevens te bekijken.
      </p>
      <form className="w-full" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="E-mailadres"
            name="email"
            type="email"
            title="Vul een geldig e-mailadres in."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Wachtwoord"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage error={message} data-testid="login-error-message" />
        <SubmitButton data-testid="sign-in-button" className="w-full mt-6">
          Inloggen
        </SubmitButton>
      </form>
      <button
        onClick={() => setCurrentView(LOGIN_VIEW.FORGOT_PASSWORD)}
        className="underline text-small-regular mt-4"
        data-testid="forgot-password-button"
      >
        Wachtwoord vergeten?
      </button>
      <span className="text-center text-ui-fg-base text-small-regular mt-6">
        Nog geen account?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="underline"
          data-testid="register-button"
        >
          Maak er een aan
        </button>
        .
      </span>
    </div>
  )
}

export default Login
