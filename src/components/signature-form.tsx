'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { textToSignature } from '@/ai/flows/text-to-signature';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { SignaturePad } from '@/components/signature-pad';
import { Loader2, PenLine, Printer, Send, Sparkles } from 'lucide-react';
import Image from 'next/image';

const formSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  signature: z.string().min(1, { message: 'A signature is required.' }),
});

type FormData = z.infer<typeof formSchema>;

export function SignatureForm() {
  const [signatureType, setSignatureType] = useState<'draw' | 'generate'>('draw');
  const [drawnSignature, setDrawnSignature] = useState('');
  const [generatedSignature, setGeneratedSignature] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      signature: '',
    },
  });

  const fullName = watch('fullName');
  const signatureData = watch('signature');

  const handleSignatureTypeChange = (value: string) => {
    const type = value as 'draw' | 'generate';
    setSignatureType(type);
    setValue('signature', type === 'draw' ? drawnSignature : generatedSignature, { shouldValidate: true });
  };
  
  const handleDrawnSignatureChange = (signature: string) => {
    setDrawnSignature(signature);
    if (signatureType === 'draw') {
      setValue('signature', signature, { shouldValidate: true });
    }
  };

  const handleGenerateSignature = async () => {
    if (!fullName) {
      toast({
        variant: 'destructive',
        title: 'Full Name Required',
        description: 'Please enter your full name before generating a signature.',
      });
      return;
    }
    setIsGenerating(true);
    setGeneratedSignature('');
    try {
      const result = await textToSignature({ text: fullName });
      if (result.signature) {
        setGeneratedSignature(result.signature);
        if (signatureType === 'generate') {
          setValue('signature', result.signature, { shouldValidate: true });
        }
      }
    } catch (error) {
      console.error('Error generating signature:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'Could not generate a signature. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const onSubmit = (data: FormData) => {
    console.log('Form Submitted:', data);
    toast({
      title: 'Document Submitted!',
      description: 'Your signed document has been successfully submitted.',
    });
  };

  return (
    <Card className="w-full printable-area">
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardHeader>
          <CardTitle className="font-headline text-primary">Service Agreement</CardTitle>
          <CardDescription>
            Please fill out the form below and provide your signature.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" {...register('fullName')} placeholder="John Doe" />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" {...register('email')} placeholder="john.doe@example.com" />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Signature</Label>
            <Tabs defaultValue="draw" onValueChange={handleSignatureTypeChange} className="w-full no-print">
              <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
                <TabsTrigger value="draw"><PenLine className="mr-2 h-4 w-4" /> Draw</TabsTrigger>
                <TabsTrigger value="generate"><Sparkles className="mr-2 h-4 w-4" /> Generate</TabsTrigger>
              </TabsList>
              <TabsContent value="draw" className="mt-4">
                <SignaturePad onSignatureChange={handleDrawnSignatureChange} />
              </TabsContent>
              <TabsContent value="generate" className="mt-4">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Your signature will be generated based on the "Full Name" you entered above.
                  </p>
                  <Button type="button" onClick={handleGenerateSignature} disabled={isGenerating || !fullName}>
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Generate with AI
                  </Button>
                  {isGenerating && <div className="flex justify-center items-center h-48 bg-white rounded-lg border border-dashed"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                  {generatedSignature && !isGenerating && (
                    <div className="p-4 bg-white rounded-lg border border-dashed flex justify-center items-center h-48">
                      <Image src={generatedSignature} alt="Generated Signature" width={300} height={150} className="signature-image-color" style={{ objectFit: 'contain' }} />
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            
            <Controller name="signature" control={control} render={({ field }) => <input type="hidden" {...field} />} />

            <div className="hidden print:block pt-4">
                <p className="text-sm text-gray-600 mb-4">By signing, I agree to the terms and conditions.</p>
                {signatureData ? (
                    <div className="border-t border-gray-300 pt-4">
                        <p className="text-sm text-gray-500">Signature:</p>
                        <Image src={signatureData} alt="User Signature" width={200} height={100} className="mt-2" />
                    </div>
                ) : (
                    <div className="border-t border-gray-300 pt-4">
                        <p className="text-sm text-gray-500">[No Signature Provided]</p>
                    </div>
                )}
            </div>
            {errors.signature && <p className="text-sm text-destructive pt-2 no-print">{errors.signature.message}</p>}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-4 no-print border-t pt-6">
          <Button type="button" variant="outline" onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print</Button>
          <Button type="submit" disabled={isSubmitting} className="bg-accent text-accent-foreground hover:bg-accent/90"><Send className="mr-2 h-4 w-4" /> Submit Document</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
