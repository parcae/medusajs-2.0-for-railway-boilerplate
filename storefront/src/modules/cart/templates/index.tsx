import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  return (
    <div className="py-8 small:py-12">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 small:grid-cols-[1fr_400px] gap-8 small:gap-12 items-start">
            <div className="flex flex-col gap-y-4">
              <div className="rounded-2xl bg-white border border-brand-100 p-6 small:p-8">
                <ItemsTemplate items={cart?.items} />
              </div>
              {!customer && <SignInPrompt />}
            </div>
            {cart && cart.region && (
              <div className="small:sticky small:top-8">
                <div className="rounded-2xl bg-white border border-brand-100 p-6 small:p-8">
                  <Summary cart={cart as any} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
