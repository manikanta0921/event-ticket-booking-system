import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../features/auth/authService'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import SuccessMessage from '../components/common/SuccessMessage'
import PageLayout from '../components/layout/PageLayout'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [apiError, setApiError] = useState('')

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!emailRegex.test(form.email)) e.email = 'Invalid email format'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm password'
    else if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (field) => (ev) => {
    setForm((prev) => ({ ...prev, [field]: ev.target.value }))
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setApiError('')
    setSuccess('')
    if (!validate()) return
    setLoading(true)
    try {
      await authService.register(form.email, form.password)
      setSuccess('Registration successful. Redirecting to login...')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      const detail = err?.response?.data?.detail
      setApiError(typeof detail === 'string' ? detail : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-semibold">Create Account</h1>
        <ErrorMessage message={apiError} />
        <SuccessMessage message={success} />
        <form onSubmit={handleSubmit}>
          <Input label="Email" type="email" value={form.email} onChange={handleChange('email')} error={errors.email} />
          <Input label="Password" type="password" value={form.password} onChange={handleChange('password')} error={errors.password} />
          <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={handleChange('confirmPassword')} error={errors.confirmPassword} />
          <Button type="submit" loading={loading} className="w-full">Register</Button>
        </form>
        <p className="mt-4 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </div>
    </PageLayout>
  )
}