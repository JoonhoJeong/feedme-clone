import { SignUpForm } from "@/features/auth/sign-up-form";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-8">
      <SignUpForm next={next} />
    </main>
  );
}
