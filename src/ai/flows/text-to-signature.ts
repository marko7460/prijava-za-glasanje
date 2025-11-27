'use server';

/**
 * @fileOverview A text-to-signature AI agent.
 *
 * - textToSignature - A function that handles the text-to-signature process.
 * - TextToSignatureInput - The input type for the textToSignature function.
 * - TextToSignatureOutput - The return type for the textToSignature function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TextToSignatureInputSchema = z.object({
  text: z.string().describe('The text to convert to a signature.'),
});
export type TextToSignatureInput = z.infer<typeof TextToSignatureInputSchema>;

const TextToSignatureOutputSchema = z.object({
  signature: z
    .string()
    .describe(
      'A stylized signature as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // keep the escaping
    ),
});
export type TextToSignatureOutput = z.infer<typeof TextToSignatureOutputSchema>;

export async function textToSignature(input: TextToSignatureInput): Promise<TextToSignatureOutput> {
  return textToSignatureFlow(input);
}

const prompt = ai.definePrompt({
  name: 'textToSignaturePrompt',
  input: {schema: TextToSignatureInputSchema},
  output: {schema: TextToSignatureOutputSchema},
  prompt: `You are a signature generator.  You will take the given text and generate a stylized signature of it.

Text: {{{text}}}

Please return the signature as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. The data should encode a PNG image.`, // keep the escaping
});

const textToSignatureFlow = ai.defineFlow(
  {
    name: 'textToSignatureFlow',
    inputSchema: TextToSignatureInputSchema,
    outputSchema: TextToSignatureOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      prompt: `generate a signature of {{{text}}}`,
      model: 'googleai/imagen-4.0-fast-generate-001',
    });

    return {
      signature: media!.url,
    };
  }
);
