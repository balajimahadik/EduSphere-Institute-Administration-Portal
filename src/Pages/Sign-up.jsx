
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

const SignUp = () => {

  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')

  // Redirect if already logged in

  const isLoggedIn =
    localStorage.getItem('isLoggedIn') === 'true'

  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />
  }

  // Registration Function

  function handleSubmit(e) {

    e.preventDefault()

    setError('')

    if (!name.trim()) {

      setError('Please enter your full name')
      return

    }

    if (password.length < 6) {

      setError('Password must be at least 6 characters')
      return

    }

    if (password !== confirmPassword) {

      setError('Passwords do not match')
      return

    }

    try {

      const existingUser = JSON.parse(
        localStorage.getItem('user')
      )

      if (existingUser) {

        setError(
          'An account already exists in this browser. Please sign in.'
        )

        return

      }

      const user = {

        name: name.trim(),
        email: email.trim().toLowerCase(),
        password

      }

      localStorage.setItem(
        'user',
        JSON.stringify(user)
      )

      localStorage.removeItem('isLoggedIn')

      alert('Registration Successful')

      navigate('/', { replace: true })

    } catch (error) {

      console.error('Registration error:', error)

      setError('Unable to register. Please try again.')

    }

  }

  // Password Icon Styling

  const eyeButtonStyle = {

    position: 'absolute',
    right: '12px',
    top: '14px',
    width: 'auto',
    padding: 0,
    border: 'none',
    background: 'transparent',
    color: 'var(--portal-text)',
    cursor: 'pointer',
    display: 'flex'

  }

  return (

    <div className="signin-container">

      <form
        className="signin-form"
        onSubmit={handleSubmit}
      >

        <h1>EduSphere</h1>

        <h4 className="text-center">
          Sign Up
        </h4>

        <p>
          Create an account to access the dashboard
        </p>

        {/* Error Message */}

        {error && (

          <div
            className="alert alert-danger py-2"
            role="alert"
          >

            {error}

          </div>

        )}

        {/* Full Name */}

        <label htmlFor="name">
          Full Name
        </label>

        <input
          id="name"
          type="text"
          placeholder="Enter your full name"
          value={name}
          autoComplete="name"
          onChange={(e) => {

            setName(e.target.value)
            setError('')

          }}
          required
        />

        {/* Email */}

        <label htmlFor="email">
          Email
        </label>

        <input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          autoComplete="email"
          onChange={(e) => {

            setEmail(e.target.value)
            setError('')

          }}
          required
        />

        {/* Password */}

        <label htmlFor="password">
          Password
        </label>

        <div style={{ position: 'relative' }}>

          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a password"
            value={password}
            autoComplete="new-password"
            onChange={(e) => {

              setPassword(e.target.value)
              setError('')

            }}
            style={{
              paddingRight: '45px'
            }}
            required
          />

          <button
            type="button"
            aria-label={
              showPassword
                ? 'Hide password'
                : 'Show password'
            }
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            style={eyeButtonStyle}
          >

            {showPassword
              ? <FiEyeOff size={20} />
              : <FiEye size={20} />}

          </button>

        </div>

        {/* Confirm Password */}

        <label htmlFor="confirmPassword">
          Confirm Password
        </label>

        <div style={{ position: 'relative' }}>

          <input
            id="confirmPassword"
            type={
              showConfirmPassword
                ? 'text'
                : 'password'
            }
            placeholder="Confirm your password"
            value={confirmPassword}
            autoComplete="new-password"
            onChange={(e) => {

              setConfirmPassword(e.target.value)
              setError('')

            }}
            style={{
              paddingRight: '45px'
            }}
            required
          />

          <button
            type="button"
            aria-label={
              showConfirmPassword
                ? 'Hide confirm password'
                : 'Show confirm password'
            }
            onClick={() =>
              setShowConfirmPassword((prev) => !prev)
            }
            style={eyeButtonStyle}
          >

            {showConfirmPassword
              ? <FiEyeOff size={20} />
              : <FiEye size={20} />}

          </button>

        </div>

        {/* Sign Up Button */}

        <button type="submit">
          Sign Up
        </button>

        <p>

          Already have an account?{' '}

          <Link to="/">
            Sign In
          </Link>

        </p>

      </form>

    </div>

  )

}

export default SignUp