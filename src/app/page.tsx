import { SignatureForm } from "@/components/signature-form";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <SignatureForm />
      </div>
    </main>
  );
}
