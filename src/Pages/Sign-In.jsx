
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

const demoUser = {
  email: 'demo@edusphere.com',
  password: 'EduSphere@123'
}

const SignIn = () => {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

 function handleSubmit(e) {

  e.preventDefault()
  setError('')

  const enteredEmail = email.trim().toLowerCase()

  // Check Demo Login First
  if (
    enteredEmail === demoUser.email &&
    password === demoUser.password
  ) {

    localStorage.setItem('isLoggedIn', 'true')

    navigate('/dashboard', { replace: true })

    return
  }

  // Check Registered User
  try {

    const user = JSON.parse(
      localStorage.getItem('user')
    )

    if (
      user &&
      enteredEmail === user.email.trim().toLowerCase() &&
      password === user.password
    ) {

      localStorage.setItem('isLoggedIn', 'true')

      navigate('/dashboard', { replace: true })

      return
    }

    setError('Invalid email or password')

  } catch (error) {

    console.error('Login error:', error)

    setError('Unable to login. Please try again.')

  }

}
  return (

    <div className="signin-container">

      <form
        className="signin-form"
        onSubmit={handleSubmit}
      >

        <h1>EduSphere</h1>

        <h4 className="text-center">
          Sign In
        </h4>

        <p>
          Welcome Back! Please login to your account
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
            placeholder="Enter your password"
            value={password}
            autoComplete="current-password"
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
            style={{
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
            }}
          >

            {showPassword
              ? <FiEyeOff size={20} />
              : <FiEye size={20} />}

          </button>

        </div>

        {/* Login Button */}

        <button type="submit">
          Login
        </button>

        <p>
          Don't have an account?{' '}
          <Link to="/signup">
            Sign Up
          </Link>
        </p>

      </form>

    </div>

  )

}

export default SignIn