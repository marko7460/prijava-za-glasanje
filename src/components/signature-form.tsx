'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { SignaturePad } from '@/components/signature-pad';
import { Printer } from 'lucide-react';
import Image from 'next/image';

const formSchema = z.object({
  fullName: z.string().min(1, { message: 'Име и презиме је обавезно.' }),
  placeOfBirth: z.string().min(1, { message: 'Место рођења је обавезно.' }),
  jmbg: z.string().min(1, { message: 'ЈМБГ је обавезан.' }),
  addressSerbia: z.string().min(1, { message: 'Адреса у Србији је обавезна.' }),
  addressAbroad: z.string().min(1, { message: 'Адреса у иностранству је обавезна.' }),
  votingCity: z.string().min(1, { message: 'Град гласања је обавезан.' }),
  date: z.string().min(1, { message: 'Датум је обавезан.' }),
  phone: z.string().min(1, { message: 'Телефон је обавезан.' }),
  email: z.string().email({ message: 'Унесите важећу и-мејл адресу.' }),
  signature: z.string().min(1, { message: 'Потпис је обавезан.' }),
});

type FormData = z.infer<typeof formSchema>;

export function SignatureForm() {
  const [drawnSignature, setDrawnSignature] = useState('');
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: 'Марко Влаховић',
      placeOfBirth: 'Београд, Србија',
      jmbg: '0704985710217',
      addressSerbia: 'Стевана Дукића 24/25, 11060 Београд',
      addressAbroad: '692 Citadel Parade, V6B1W8 Vancouver, BC, Canada',
      votingCity: 'Ванкувер, Канада',
      date: '11/06/2023',
      phone: '+17786805478',
      email: 'vlahovic74@gmail.com',
      signature: '',
    },
  });

  const signatureData = watch('signature');

  const handleDrawnSignatureChange = (signature: string) => {
    setDrawnSignature(signature);
    setValue('signature', signature, { shouldValidate: true });
  };

  const handlePrint = () => {
    window.print();
  };

  const onSubmit = (data: FormData) => {
    // This is a no-op because the submit button is removed.
    console.log(data);
  };

  return (
    <Card className="w-full printable-area shadow-lg bg-white font-serif text-black">
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="p-8 sm:p-12 space-y-4">
          <div className="text-center space-y-4 mb-8">
            <p className="text-sm">
              У складу са чланом 16. став 1. Закона о Јединственом бирачком списку
              (,,Службени гласник Републике Србије" број 104/2009 и 99/2011) подносим:
            </p>
            <h1 className="font-bold text-lg tracking-wider">ЗАХТЕВ</h1>
            <h2 className="font-bold text-lg tracking-wider">
              ЗА УПИС У БИРАЧКИ СПИСАК ПОДАТКА<br />
              ДА ЋЕ БИРАЧ ГЛАСАТИ У ИНОСТРАНСТВУ
            </h2>
          </div>

          <div className="space-y-6">
            <FormFieldItem label="1. Име и презиме:" name="fullName" register={register} errors={errors} />
            <FormFieldItem label="2. Место рођења:" name="placeOfBirth" register={register} errors={errors} />
            <FormFieldItem label="3. Јединствени матични број грађана:" name="jmbg" register={register} errors={errors} />
            <FormFieldItem label="4. Адреса пребивалишта у Србији:" name="addressSerbia" register={register} errors={errors} />
            <FormFieldItem label="5. Адреса боравка у иностранству:" name="addressAbroad" register={register} errors={errors} />
            <FormFieldItem label="6. Град, држава – где желим да гласам у иностранству:" name="votingCity" register={register} errors={errors} />
          </div>

          <p className="text-sm pt-8">
            Уз захтев прилажем копију пасоша/личне карте Републике Србије.
          </p>
          
          <div className="grid grid-cols-3 gap-8 pt-8">
            <div className="col-span-1">
              <FormFieldItem label="(датум)" name="date" register={register} errors={errors} labelInside={true} />
            </div>
            <div className="col-span-2 text-right">
              
            </div>
          </div>
          
          <div className="space-y-6 pt-4">
             <FormFieldItem label="(телефон)" name="phone" register={register} errors={errors} labelInside={true} />
             <FormFieldItem label="(и-мејл)" name="email" type="email" register={register} errors={errors} labelInside={true} />
          </div>


          <div className="space-y-2 pt-8 no-print">
            <Label className="font-normal">Потпис:</Label>
            <SignaturePad onSignatureChange={handleDrawnSignatureChange} />
            {errors.signature && <p className="text-sm text-red-600 pt-1">{errors.signature.message}</p>}
          </div>
          
          <Controller name="signature" control={control} render={({ field }) => <input type="hidden" {...field} />} />

          <div className="hidden print:block pt-12">
              {signatureData ? (
                  <div className="pt-4">
                      <Image src={signatureData} alt="User Signature" width={200} height={100} className="mt-2" />
                      <div className="border-t border-black w-72"></div>
                      <p className="text-sm text-center w-72">(потпис)</p>
                  </div>
              ) : (
                  <div className="pt-4">
                      <div className="border-t border-black w-72"></div>
                      <p className="text-sm text-center w-72">(потпис)</p>
                  </div>
              )}
          </div>
        </CardContent>
        <div className="flex justify-end gap-4 no-print border-t pt-6 p-8">
          <Button type="button" variant="outline" onClick={handlePrint} className="text-black border-black"><Printer className="mr-2 h-4 w-4" /> Штампај</Button>
        </div>
      </form>
    </Card>
  );
}


function FormFieldItem({ label, name, type = 'text', register, errors, labelInside = false }: any) {
  const hasError = errors[name];
  return (
    <div className="flex items-baseline">
      {!labelInside && <label htmlFor={name} className="w-1/3 text-sm flex-shrink-0">{label}</label>}
      <div className="flex-grow">
        <Input
          id={name}
          type={type}
          {...register(name)}
          className={`bg-transparent border-0 border-b-2 border-dotted border-black rounded-none p-1 text-sm w-full focus:outline-none focus:ring-0 focus:border-solid ${hasError ? 'border-red-500' : ''}`}
        />
        {labelInside && <label htmlFor={name} className="text-xs text-center block pt-1">{label}</label>}
        {hasError && <p className="text-sm text-red-600 pt-1">{errors[name].message}</p>}
      </div>
    </div>
  );
}
