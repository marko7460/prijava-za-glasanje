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
      'A stylized signature as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type TextToSignatureOutput = z.infer<typeof TextToSignatureOutputSchema>;

export async function textToSignature(input: TextToSignatureInput): Promise<TextToSignatureOutput> {
  return textToSignatureFlow(input);
}

const textToSignatureFlow = ai.defineFlow(
  {
    name: 'textToSignatureFlow',
    inputSchema: TextToSignatureInputSchema,
    outputSchema: TextToSignatureOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      prompt: `generate a signature of ${input.text}`,
      model: 'googleai/imagen-4.0-fast-generate-001',
    });

    return {
      signature: media!.url,
    };
  }
);
