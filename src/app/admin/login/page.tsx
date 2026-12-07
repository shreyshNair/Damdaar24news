import { LoginForm } from "../ui";

export default function LoginPage() {
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-rule bg-paper p-8">
      <h1 className="headline text-[1.8rem]">न्यूज़रूम में लॉग इन</h1>
      <p className="mb-6 mt-1 text-[0.95rem] text-muted">खाता एडमिन से बनवाएं।</p>
      <LoginForm />
    </div>
  );
}
