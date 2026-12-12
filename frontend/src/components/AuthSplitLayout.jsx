export default function AuthSplitLayout({ children }) {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-page px-6 py-12">
      {children}
    </div>
  );
}
