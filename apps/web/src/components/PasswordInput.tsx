import { useId, useState, type InputHTMLAttributes } from 'react'

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: string
  labelClassName?: string
  inputClassName?: string
  wrapperClassName?: string
}

export default function PasswordInput({
  label,
  labelClassName = '',
  inputClassName = '',
  wrapperClassName = '',
  id,
  style,
  disabled,
  ...input
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={inputId} className={labelClassName}>
          {label}
        </label>
      )}
      <div className="relative">
        <input
          {...input}
          id={inputId}
          type={visible ? 'text' : 'password'}
          disabled={disabled}
          className={inputClassName}
          style={{ minHeight: '2.75rem', paddingRight: '3rem', ...style }}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          disabled={disabled}
          aria-controls={inputId}
          aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          className="sk-password-toggle absolute inset-y-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-lg text-[#44556a] transition-colors hover:text-[#0a7c58] active:text-[#066146] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a7c58] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.6 12S6.1 5.7 12 5.7s9.4 6.3 9.4 6.3-3.5 6.3-9.4 6.3S2.6 12 2.6 12Z" />
            <circle cx="12" cy="12" r="2.8" />
            {!visible && <path d="M4.2 4.2l15.6 15.6" />}
          </svg>
        </button>
      </div>
    </div>
  )
}
