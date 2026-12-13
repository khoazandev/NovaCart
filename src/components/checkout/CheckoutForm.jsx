const fields = [
  {
    id: 'fullName',
    label: 'Full name',
    type: 'text',
    placeholder: 'Nguyen Van A',
    autoComplete: 'name',
  },
  {
    id: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'you@example.com',
    autoComplete: 'email',
  },
  {
    id: 'phone',
    label: 'Phone',
    type: 'tel',
    placeholder: '0912345678',
    autoComplete: 'tel',
  },
  {
    id: 'address',
    label: 'Address',
    type: 'text',
    placeholder: '123 Nguyen Trai Street',
    autoComplete: 'street-address',
  },
  {
    id: 'city',
    label: 'City',
    type: 'text',
    placeholder: 'Ho Chi Minh City',
    autoComplete: 'address-level2',
  },
]

function CheckoutForm({ formValues, errors, isSubmitting, onChange, onSubmit }) {
  return (
    <form className="checkout-form" onSubmit={onSubmit} noValidate>
      <h2>Shipping information</h2>

      <div className="checkout-fields">
        {fields.map((field) => (
          <div className="field-group" key={field.id}>
            <label htmlFor={field.id}>{field.label}</label>
            <input
              id={field.id}
              name={field.id}
              type={field.type}
              autoComplete={field.autoComplete}
              value={formValues[field.id]}
              onChange={onChange}
              placeholder={field.placeholder}
              aria-describedby={errors[field.id] ? `${field.id}-error` : undefined}
              aria-invalid={Boolean(errors[field.id])}
            />
            {errors[field.id] && (
              <p className="field-error" id={`${field.id}-error`} role="alert">
                {errors[field.id]}
              </p>
            )}
          </div>
        ))}
      </div>

      <button type="submit" className="button checkout-submit" disabled={isSubmitting}>
        {isSubmitting ? 'Placing order...' : 'Place order'}
      </button>
    </form>
  )
}

export default CheckoutForm
