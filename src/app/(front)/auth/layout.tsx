export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex justify-center items-center px-4 py-10">
      <div className="w-full max-w-[440px] rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}
