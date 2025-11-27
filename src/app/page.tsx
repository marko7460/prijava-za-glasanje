import { SignatureForm } from "@/components/signature-form";
import { PenSquare } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="flex flex-col items-center text-center mb-8 no-print">
          <div className="bg-primary text-primary-foreground p-3 rounded-full mb-4">
            <PenSquare className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold text-primary tracking-tight font-headline">
            Signet
          </h1>
          <p className="mt-2 text-lg text-foreground/80 max-w-2xl">
            A seamless solution for digital document signing. Fill out the form, provide your signature, and submit your document with confidence.
          </p>
        </header>
        <SignatureForm />
      </div>
    </main>
  );
}
