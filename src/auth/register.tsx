import { FormEvent, useState } from 'react'
import { auth, db } from '../firebase/firebase'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { useNavigate, Link } from 'react-router-dom'

const Register = () => {
    const navigate = useNavigate()

    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [repassword, setRepassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    const lsuEmailRegex = /^[^@\s]+@lsu\.edu$/i

    const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError(null)

        if (!lsuEmailRegex.test(email.trim())) return setError('Please register with your @lsu.edu email')
        if (password.length < 6) return setError('Password must be at least 6 characters')
        if (password !== repassword) return setError('Passwords do not match')

        try {
            setSubmitting(true)
            const newuser = await createUserWithEmailAndPassword(auth, email.trim(), password)
            await setDoc(doc(db, 'Users', newuser.user.uid), {
                username,
                email: email.trim(),
                id: newuser.user.uid,
            })

            await setDoc(doc(db, 'UserChats', newuser.user.uid), {
                chats: [],
            })

            navigate('/')
        } catch (err: any) {
            console.error(err)
            setError(err?.message ?? 'Failed to create account')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-purple-900 shadow-md">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center font-bold text-purple-900 text-lg">
                            LSU
                        </div>
                        <span className="text-white font-bold text-xl">Geaux-Zone Marketplace</span>
                    </div>
                    <div>
                        <Link to="/" className="px-4 py-1 rounded-2xl bg-yellow-400 text-purple-900 font-semibold hover:bg-yellow-300">Home</Link>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center py-12 px-4">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                    <div className="text-center mb-6">
                        <div className="mx-auto w-16 h-16 bg-yellow-400 rounded-lg flex items-center justify-center font-bold text-purple-900 text-2xl">LSU</div>
                        <h1 className="text-2xl font-bold text-gray-900 mt-4">Create an account</h1>
                        <p className="text-sm text-gray-500">Register with your @lsu.edu account</p>
                    </div>

                    <form onSubmit={handleRegister} noValidate>
                        <label className="block text-sm font-medium text-gray-700">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Your display name"
                            className="mt-1 mb-4 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />

                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@lsu.edu"
                            className="mt-1 mb-4 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />

                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            className="mt-1 mb-4 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />

                        <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                        <input
                            type="password"
                            name="repassword"
                            value={repassword}
                            onChange={(e) => setRepassword(e.target.value)}
                            placeholder="Re-enter password"
                            className="mt-1 mb-4 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />

                        {error && <div role="alert" className="text-sm text-red-600 mb-4">{error}</div>}

                        <button
                            type="submit"
                            className={`w-full px-4 py-3 rounded-lg font-semibold text-white ${
                                submitting || !lsuEmailRegex.test(email.trim()) || password.length < 6 || password !== repassword
                                    ? 'bg-purple-900/60 cursor-not-allowed opacity-80'
                                    : 'bg-purple-900 hover:bg-purple-800'
                            }`}
                            disabled={submitting || !lsuEmailRegex.test(email.trim()) || password.length < 6 || password !== repassword}
                        >
                            {submitting ? 'Creating account…' : 'Create account'}
                        </button>

                        <div className="mt-4 text-center text-sm text-gray-600">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-purple-900 hover:underline">Sign in</Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    )
}

export default Register