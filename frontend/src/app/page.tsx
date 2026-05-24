import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
        <p className="text-sm font-medium text-indigo-600 mb-2">DSO PROJECT</p>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Home for data science workflows and shared analytics.
        </h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Bring together insights, users, and collaborative dashboards
          in a polished web experience. Sign up to get started or log
          in to continue working with your data.
        </p>
        <div className="flex gap-3 flex-wrap">
          <Link
            href="/signup"
            className="px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            Create account
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Login
          </Link>
          <Link
            href="/tasks"
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            View tasks
          </Link>
        </div>
      </div>
    </main>
  )
}