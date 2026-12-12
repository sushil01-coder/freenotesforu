import { useState } from 'react'

/**
 * Tiny helper for forms that are validated in the browser. The inputs are uncontrolled and have `name`s;
 * on submit the values are read with FormData and checked with a function from utils/validation.js.
 *
 *   const { errors, submitted, handleSubmit } = useFormValidation(validateLoginForm, (values) => …)
 *
 * `onValid(values)` runs only when there are no errors. The first invalid field receives focus.
 */
export function useFormValidation(validate, onValid) {
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const found = validate(values)
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      setSubmitted(false)
      form.elements[firstInvalid]?.focus()
      return
    }
    setSubmitted(true)
    onValid?.(values, form)
  }

  return { errors, submitted, handleSubmit, reset: () => setSubmitted(false) }
}
