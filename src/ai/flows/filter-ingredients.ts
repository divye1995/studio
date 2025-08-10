'use server';

/**
 * @fileOverview Filters ingredients based on importance to the recipe.
 *
 * - filterIngredients - A function that filters ingredients based on importance to the recipe.
 * - FilterIngredientsInput - The input type for the filterIngredients function.
 * - FilterIngredientsOutput - The return type for the filterIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilterIngredientsInputSchema = z.object({
  ingredients: z
    .string()
    .describe('A comma-separated list of ingredients in the recipe.'),
  recipe: z.string().describe('The recipe to filter ingredients from.'),
});
export type FilterIngredientsInput = z.infer<typeof FilterIngredientsInputSchema>;

const FilterIngredientsOutputSchema = z.object({
  criticalIngredients: z
    .array(z.string())
    .describe('The ingredients that are critical to the recipe.'),
  optionalIngredients: z
    .array(z.string())
    .describe('The ingredients that can be omitted from the recipe.'),
  explanation: z
    .string()
    .describe('An explanation of why the ingredients were classified as critical or optional.'),
});
export type FilterIngredientsOutput = z.infer<typeof FilterIngredientsOutputSchema>;

export async function filterIngredients(input: FilterIngredientsInput): Promise<FilterIngredientsOutput> {
  return filterIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'filterIngredientsPrompt',
  input: {schema: FilterIngredientsInputSchema},
  output: {schema: FilterIngredientsOutputSchema},
  prompt: `You are a recipe expert who can determine which ingredients are critical to a recipe and which can be omitted.

  Recipe: {{{recipe}}}
  Ingredients: {{{ingredients}}}

  Determine which ingredients are critical to the recipe and which can be omitted. Explain your reasoning.

  Return the critical ingredients and optional ingredients as arrays of strings.
  `,
});

const filterIngredientsFlow = ai.defineFlow(
  {
    name: 'filterIngredientsFlow',
    inputSchema: FilterIngredientsInputSchema,
    outputSchema: FilterIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
